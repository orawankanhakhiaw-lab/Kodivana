
const Groq = require("groq-sdk");
const { GoogleGenAI } = require("@google/genai");
const pool = require("../config/db");

const {
    MAX_TOKENS_PER_REQUEST
} = require("./aiQuotaService");

// ==========================================
// 1. AI PROVIDERS
// ==========================================

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const MODELS = {
    basic: "openai/gpt-oss-20b",
    challenge: "qwen/qwen3.8-27b",
    chat: "gemini-3.5-flash-lite"
};

const SYSTEM_PROMPT = `
You are a friendly programming tutor for a coding learning platform.

Explain programming concepts clearly and help students learn.
Do not immediately provide complete solutions to exercises unless necessary.

When providing feedback:
- Respond in Thai.
- Be concise and easy to understand.
- Explain only the errors provided.
- Avoid repeating the same explanation.
- Keep each section short.
- Complete all sentences before ending the response.
`.trim();

// ==========================================
// 2. TOKEN SETTINGS
// ==========================================

// จำกัดขนาดคำตอบต่อคำขอ
// ไม่ใช่โควต้า Tokens รายวัน
const MAX_OUTPUT_TOKENS = 900;
const MIN_OUTPUT_TOKENS = 64;
const TOKEN_SAFETY_MARGIN = 64;

// จำกัดเวลาการเรียก Provider
const AI_TIMEOUT_MS = 30000;

// จัดลำดับคำขอของผู้ใช้คนเดียวกัน
// ภายใน Node.js process เดียว
const userQueues = new Map();

// ==========================================
// 3. ERROR HELPERS
// ==========================================

function createAIError(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
}

function getCategory(usageType, exerciseType) {
    if (usageType === "chat") {
        return "chat";
    }

    if (
        usageType === "feedback" &&
        ["basic", "challenge"].includes(exerciseType)
    ) {
        return exerciseType;
    }

    throw createAIError(
        "INVALID_AI_CONTEXT",
        "ไม่สามารถระบุประเภทการใช้งาน AI ได้"
    );
}

// ==========================================
// 4. VALIDATE TOKEN USAGE
// ==========================================

function validateUsage(usage) {
    const promptTokens = Number(
        usage?.prompt_tokens
    );

    const completionTokens = Number(
        usage?.completion_tokens
    );

    const totalTokens = Number(
        usage?.total_tokens
    );

    const values = [
        promptTokens,
        completionTokens,
        totalTokens
    ];

    if (
        !values.every(
            (value) =>
                Number.isSafeInteger(value) &&
                value >= 0
        )
    ) {
        throw createAIError(
            "INVALID_TOKEN_USAGE",
            "AI ไม่ส่งข้อมูล Tokens ที่ถูกต้อง"
        );
    }

    if (
        totalTokens <
        promptTokens + completionTokens
    ) {
        throw createAIError(
            "INVALID_TOKEN_USAGE",
            "จำนวน Tokens รวมไม่สอดคล้องกับข้อมูล AI"
        );
    }

    return {
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens
    };
}

// ==========================================
// 5. TOKEN BUDGET
// ==========================================

// จำกัด Tokens ต่อคำขอเท่านั้น
// ไม่ตรวจยอด Tokens ที่ใช้ไปในแต่ละวัน

function calculateTokenBudget(inputTokens) {
    const requestBudget =
        MAX_TOKENS_PER_REQUEST;

    const availableOutput =
        requestBudget -
        inputTokens -
        TOKEN_SAFETY_MARGIN;

    if (
        !Number.isFinite(availableOutput) ||
        availableOutput < MIN_OUTPUT_TOKENS
    ) {
        throw createAIError(
            "AI_REQUEST_TOKEN_LIMIT",
            "ข้อความที่ส่งให้ AI มีขนาดใหญ่เกินขีดจำกัดต่อคำขอ"
        );
    }

    return {
        requestBudget,
        inputTokens,
        maxOutputTokens: Math.min(
            MAX_OUTPUT_TOKENS,
            Math.floor(availableOutput)
        )
    };
}

// ==========================================
// 6. ESTIMATE GROQ INPUT TOKENS
// ==========================================

// Groq SDK ที่ใช้อยู่ไม่ได้ให้ API สำหรับ
// นับ Input Tokens ล่วงหน้าอย่างแม่นยำ
// ค่านี้เป็นเพียงการประมาณเพื่อกำหนดงบ
// ต้องตรวจสอบ Usage จริงหลัง AI ตอบกลับ

function estimateGroqInputTokens(message) {
    const text =
        SYSTEM_PROMPT + "\n" + message;

    const characters = Array.from(text);

    let estimatedTokens = 0;

    for (const char of characters) {
        if (/[\u0E00-\u0E7F]/u.test(char)) {
            // ภาษาไทยอาจใช้หลาย Tokens ต่ออักขระ
            estimatedTokens += 1.5;
        } else if (/[A-Za-z0-9]/.test(char)) {
            estimatedTokens += 0.35;
        } else if (/\s/.test(char)) {
            estimatedTokens += 0.25;
        } else {
            estimatedTokens += 0.75;
        }
    }

    return Math.ceil(estimatedTokens) + 32;
}

// ==========================================
// 7. COUNT GEMINI INPUT TOKENS
// ==========================================

async function countGeminiInputTokens(
    gemini,
    model,
    message
) {
    const [userResult, systemResult] =
        await Promise.all([
            gemini.models.countTokens({
                model,
                contents: message
            }),

            gemini.models.countTokens({
                model,
                contents: SYSTEM_PROMPT
            })
        ]);

    const inputTokens =
        Number(userResult?.totalTokens) +
        Number(systemResult?.totalTokens);

    if (
        !Number.isSafeInteger(inputTokens) ||
        inputTokens < 0
    ) {
        throw createAIError(
            "INVALID_INPUT_TOKENS",
            "ไม่สามารถตรวจสอบ Input Tokens ได้"
        );
    }

    return inputTokens;
}

// ==========================================
// 8. TIMEOUT HELPER
// ==========================================

async function withTimeout(
    operation,
    timeoutMs = AI_TIMEOUT_MS
) {
    const controller = new AbortController();

    let timeoutId;

    const timeoutPromise = new Promise(
        (_, reject) => {
            timeoutId = setTimeout(() => {
                controller.abort();

                reject(
                    createAIError(
                        "AI_TIMEOUT",
                        "AI ใช้เวลาประมวลผลเกิน 30 วินาที"
                    )
                );
            }, timeoutMs);
        }
    );

    try {
        return await Promise.race([
            operation(controller.signal),
            timeoutPromise
        ]);
    } finally {
        clearTimeout(timeoutId);
    }
}

// ==========================================
// 9. REQUEST AI
// ==========================================

async function requestAI(
    message,
    category
) {
    let model = MODELS[category];

    // ======================================
    // GEMINI: AI CHAT
    // ======================================

    if (category === "chat") {
        const gemini = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        return withTimeout(async (signal) => {
            const inputTokens =
                await countGeminiInputTokens(
                    gemini,
                    model,
                    message
                );

            const budget =
                calculateTokenBudget(
                    inputTokens
                );

            const response =
                await gemini.models.generateContent({
                    model,
                    contents: message,
                    config: {
                        systemInstruction:
                            SYSTEM_PROMPT,

                        maxOutputTokens:
                            budget.maxOutputTokens,

                        abortSignal: signal
                    }
                });

            const metadata =
                response.usageMetadata || {};

            const promptTokens = Number(
                metadata.promptTokenCount
            );

            const totalTokens = Number(
                metadata.totalTokenCount
            );

            // Gemini อาจรายงาน Thoughts Tokens
            // แยกจาก Candidates Tokens
            const candidatesTokens = Number(
                metadata.candidatesTokenCount || 0
            );

            const thoughtsTokens = Number(
                metadata.thoughtsTokenCount || 0
            );

            const completionTokens =
                candidatesTokens + thoughtsTokens;

            const usage = validateUsage({
                prompt_tokens: promptTokens,
                completion_tokens:
                    completionTokens,
                total_tokens: totalTokens
            });

            console.log("Gemini Token Usage:", {
                category,
                model,
                promptTokens:
                    usage.prompt_tokens,
                candidatesTokens,
                thoughtsTokens,
                totalTokens:
                    usage.total_tokens
            });

            return {
                model,
                reply: response.text,
                usage
            };
        });
    }

    // ======================================
    // GROQ: BASIC / CHALLENGE
    // ======================================

    return withTimeout(async (signal) => {
        const inputTokens =
            estimateGroqInputTokens(message);

        const budget =
            calculateTokenBudget(
                inputTokens
            );

        const completion =
            await groq.chat.completions.create(
                {
                    model,

                    messages: [
                        {
                            role: "system",
                            content: SYSTEM_PROMPT
                        },
                        {
                            role: "user",
                            content: message
                        }
                    ],

                    ...(category === "basic" && model === "openai/gpt-oss-20b"
    ? { reasoning_effort: "low" }
    : {}),
max_completion_tokens: budget.maxOutputTokens
                },
                {
                    signal,
                    timeout: AI_TIMEOUT_MS,
                    maxRetries: 0
                }
            );

        const usage = validateUsage(
            completion.usage
        );

        const reasoningTokens =
            completion.usage
                ?.completion_tokens_details
                ?.reasoning_tokens ??
            completion.usage
                ?.output_tokens_details
                ?.reasoning_tokens ??
            null;

        // Reasoning Tokens ของ Groq
        // โดยทั่วไปนับรวมอยู่ใน Completion Tokens
        // ไม่บวกซ้ำอีกครั้ง

        model = completion.model || model;

        console.log("Groq Token Usage:", {
            category,
            model,
            promptTokens:
                usage.prompt_tokens,
            completionTokens:
                usage.completion_tokens,
            reasoningTokens,
            totalTokens:
                usage.total_tokens
        });

        return {
            model,
            reply:
                completion.choices[0]
                    ?.message?.content,
            usage
        };
    });
}

// ==========================================
// 10. SERIALIZE REQUESTS PER USER
// ==========================================

// คงการจัดลำดับคำขอของผู้ใช้คนเดียวกัน
// เพื่อรักษาพฤติกรรมระบบเดิม
// ไม่เปิด DB Transaction ระหว่างรอ AI

async function runForUser(
    userId,
    task
) {
    const previous =
        userQueues.get(userId) ||
        Promise.resolve();

    const current = previous
        .catch(() => {})
        .then(task);

    const settled = current
        .then(
            () => undefined,
            () => undefined
        );

    userQueues.set(userId, settled);

    try {
        return await current;
    } finally {
        if (
            userQueues.get(userId) === settled
        ) {
            userQueues.delete(userId);
        }
    }
}

// ==========================================
// 11. SAVE TOKEN USAGE
// ==========================================

// ยังคงบันทึก Tokens จริงทุกคำขอ
// เพื่อดูสถิติและตรวจสอบการใช้งาน
// แต่ไม่ใช้ข้อมูลนี้เพื่อจำกัดรายวัน

async function saveTokenUsage({
    userId,
    exerciseId,
    usageType,
    language,
    model,
    usage
}) {
    await pool.query(
        `
        INSERT INTO ai_usage_logs (
            user_id,
            exercise_id,
            usage_type,
            language,
            model,
            prompt_tokens,
            completion_tokens,
            total_tokens
        )
        VALUES (
            $1, $2, $3, $4,
            $5, $6, $7, $8
        )
        `,
        [
            userId,
            exerciseId,
            usageType,
            language,
            model,
            usage.prompt_tokens,
            usage.completion_tokens,
            usage.total_tokens
        ]
    );
}

// ==========================================
// 12. MAIN ASK AI FUNCTION
// ==========================================

async function askAI(
    message,
    context = {}
) {
    const {
        userId = null,
        exerciseId = null,
        usageType = null,
        language = null,
        exerciseType = null
    } = context;

    const numericUserId = Number(userId);

    if (
        userId == null ||
        !Number.isSafeInteger(numericUserId) ||
        numericUserId <= 0
    ) {
        throw createAIError(
            "INVALID_USER",
            "ไม่พบข้อมูลผู้ใช้งาน AI"
        );
    }

    if (
        typeof message !== "string" ||
        !message.trim()
    ) {
        throw createAIError(
            "INVALID_AI_MESSAGE",
            "กรุณาระบุข้อความสำหรับ AI"
        );
    }

    const category = getCategory(
        usageType,
        exerciseType
    );

    const numericExerciseId =
        category === "chat"
            ? null
            : Number(exerciseId);

    if (
        category !== "chat" &&
        (
            exerciseId == null ||
            !Number.isSafeInteger(
                numericExerciseId
            ) ||
            numericExerciseId <= 0
        )
    ) {
        throw createAIError(
            "INVALID_EXERCISE",
            "ไม่พบข้อมูลแบบฝึกหัด"
        );
    }

    return runForUser(
        numericUserId,
        async () => {

            // ==============================
            // ตรวจสอบประเภทแบบฝึกหัด
            // ==============================

            if (category !== "chat") {
                const exerciseResult =
                    await pool.query(
                        `
                        SELECT type
                        FROM exercises
                        WHERE id = $1
                        `,
                        [numericExerciseId]
                    );

                if (
                    exerciseResult.rows[0]
                        ?.type !== category
                ) {
                    throw createAIError(
                        "INVALID_EXERCISE_TYPE",
                        "ประเภทแบบฝึกหัดไม่ตรงกับข้อมูลในระบบ"
                    );
                }
            }

            // ==============================
            // เรียก AI
            // ==============================

            // ไม่ตรวจสอบโควต้า Tokens รายวัน
            // Basic / Challenge / Chat
            // เรียก AI ได้โดยไม่ถูกจำกัด
            // ด้วย DAILY_LIMITS ของเว็บไซต์

            const {
                model,
                reply,
                usage
            } = await requestAI(
                message,
                category
            );

            // ==============================
            // ตรวจสอบจำนวน Tokens จริง
            // ==============================

            const actualUsage =
                validateUsage(usage);

            // บันทึก Usage ที่ Provider รายงาน
            // แม้จะเกินขนาดคำขอที่กำหนด
            await saveTokenUsage({
                userId: numericUserId,

                exerciseId:
                    numericExerciseId,

                usageType,
                language,
                model,

                usage: actualUsage
            });

            // ==============================
            // ตรวจขนาด Tokens ต่อคำขอ
            // ==============================

            if (
                actualUsage.total_tokens >
                MAX_TOKENS_PER_REQUEST
            ) {
                throw createAIError(
                    "AI_REQUEST_TOKEN_LIMIT",
                    `คำขอนี้ใช้ Tokens เกิน ${MAX_TOKENS_PER_REQUEST.toLocaleString("en-US")} Tokens`
                );
            }

            // ==============================
            // ตรวจสอบคำตอบ AI
            // ==============================

            if (
                typeof reply !== "string" ||
                !reply.trim()
            ) {
                throw createAIError(
                    "AI_EMPTY_RESPONSE",
                    "AI ไม่สามารถสร้างคำตอบได้"
                );
            }

            console.log(
                "AI Token Usage saved successfully"
            );

            return reply;
        }
    );
}

// ==========================================
// 13. EXPORT
// ==========================================

module.exports = {
    askAI
};
