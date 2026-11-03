function variableExists(ast, ruleData) {

  const variableName = ruleData.name;

  if (!variableName) {
    return {
      passed: false,
    };
  }

  const body = ast.program.body;

  for (const node of body) {

    if (node.type !== "VariableDeclaration") {
      continue;
    }

    for (const declaration of node.declarations) {

      if (
        declaration.id &&
        declaration.id.type === "Identifier" &&
        declaration.id.name === variableName
      ) {

        return {
          passed: true,
        };

      }

    }

  }

  return {
    passed: false,
  };
}


function variableNotExists(ast, ruleData) {

  const variableName = ruleData.name;

  if (!variableName) {
    return {
      passed: false,
    };
  }

  const body = ast.program.body;

  for (const node of body) {

    if (node.type !== "VariableDeclaration") {
      continue;
    }

    for (const declaration of node.declarations) {

      if (
        declaration.id &&
        declaration.id.type === "Identifier" &&
        declaration.id.name === variableName
      ) {

        return {
          passed: false,
        };

      }

    }

  }

  return {
    passed: true,
  };
}


function runRule(ruleName, ast, ruleData) {

  const rule = rules[ruleName];

  if (!rule) {

    return {
      passed: false,
    };

  }

  return rule(ast, ruleData);

}

function variableType(ast, ruleData) {

  const variableName = ruleData.name;
  const expectedType = ruleData.type;

  if (!variableName || !expectedType) {
    return {
      passed: false,
    };
  }

  const body = ast.program.body;

  for (const node of body) {

    if (node.type !== "VariableDeclaration") {
      continue;
    }

    for (const declaration of node.declarations) {

      if (
        declaration.id &&
        declaration.id.type === "Identifier" &&
        declaration.id.name === variableName
      ) {

        const init = declaration.init;

        if (!init) {
          return {
            passed: false,
          };
        }

        let actualType = null;

        switch (init.type) {

          case "NumericLiteral":
            actualType = "number";
            break;

          case "StringLiteral":
            actualType = "string";
            break;

          case "BooleanLiteral":
            actualType = "boolean";
            break;

          case "NullLiteral":
            actualType = "null";
            break;

          case "ArrayExpression":
            actualType = "array";
            break;

          case "ObjectExpression":
            actualType = "object";
            break;

          default:
            actualType = null;

        }

        return {
          passed: actualType === expectedType,
        };

      }

    }

  }

  return {
    passed: false,
  };
}

function variableOperator(ast, ruleData) {

  const variableName = ruleData.name;
  const expectedOperator = ruleData.operator;

  if (!variableName || !expectedOperator) {
    return {
      passed: false,
    };
  }

  const body = ast.program.body;

  for (const node of body) {

    if (node.type !== "VariableDeclaration") {
      continue;
    }

    for (const declaration of node.declarations) {

      if (
        declaration.id &&
        declaration.id.type === "Identifier" &&
        declaration.id.name === variableName
      ) {

        const init = declaration.init;

        if (!init) {
          return {
            passed: false,
          };
        }

        if (
          init.type === "BinaryExpression" &&
          init.operator === expectedOperator
        ) {

          return {
            passed: true,
          };

        }

        return {
          passed: false,
        };
      }
    }
  }

  return {
    passed: false,
  };
}

function variableComparison(ast, ruleData) {

  const variableName = ruleData.name;
  const expectedOperator = ruleData.operator;
  const expectedValue = ruleData.value;

  if (
    !variableName ||
    !expectedOperator ||
    expectedValue === undefined
  ) {
    return {
      passed: false,
    };
  }

  function getLiteralValue(node) {

    if (!node || typeof node !== "object") {
      return undefined;
    }

    if (
      node.type === "NumericLiteral" ||
      node.type === "StringLiteral" ||
      node.type === "BooleanLiteral"
    ) {
      return node.value;
    }

    if (node.type === "NullLiteral") {
      return null;
    }

    return undefined;
  }

  function checkNode(node) {

    if (!node || typeof node !== "object") {
      return false;
    }

    /*
     * ตรวจสอบ BinaryExpression
     *
     * ตัวอย่าง:
     *
     * age > 18
     *
     * left     = age
     * operator = >
     * right    = 18
     */
    if (node.type === "BinaryExpression") {

      const left = node.left;
      const right = node.right;

      if (
        left &&
        left.type === "Identifier" &&
        left.name === variableName &&
        node.operator === expectedOperator
      ) {

        const actualValue = getLiteralValue(right);

        if (actualValue !== undefined) {

          return String(actualValue) === String(expectedValue);

        }

      }

    }

    /*
     * ตรวจสอบ node ลูก
     */
    for (const key of Object.keys(node)) {

      /*
       * ข้าม metadata ที่ไม่ใช่ AST
       */
      if (
        key === "loc" ||
        key === "start" ||
        key === "end" ||
        key === "tokens" ||
        key === "comments"
      ) {
        continue;
      }

      const value = node[key];

      if (Array.isArray(value)) {

        for (const child of value) {

          if (
            child &&
            typeof child === "object" &&
            checkNode(child)
          ) {
            return true;
          }

        }

      } else if (
        value &&
        typeof value === "object" &&
        value.type
      ) {

        if (checkNode(value)) {
          return true;
        }

      }

    }

    return false;
  }

  return {
    passed: checkNode(ast),
  };
}

function logicalOperator(ast, ruleData) {

  const expectedOperator = ruleData.operator;

  if (!expectedOperator) {
    return {
      passed: false,
    };
  }

  function checkNode(node) {

    if (!node || typeof node !== "object") {
      return false;
    }

    // ตรวจสอบ LogicalExpression
    if (
      node.type === "LogicalExpression" &&
      node.operator === expectedOperator
    ) {
      return true;
    }

    // ตรวจสอบ UnaryExpression สำหรับ !
    if (
      node.type === "UnaryExpression" &&
      node.operator === expectedOperator
    ) {
      return true;
    }

    // ตรวจสอบ node ลูก
    for (const key of Object.keys(node)) {

      const value = node[key];

      if (Array.isArray(value)) {

        for (const child of value) {

          if (checkNode(child)) {
            return true;
          }

        }

      } else if (
        value &&
        typeof value === "object" &&
        value.type
      ) {

        if (checkNode(value)) {
          return true;
        }

      }

    }

    return false;
  }

  return {
    passed: checkNode(ast),
  };
}

function templateLiteral(ast, ruleData) {

  const variableName = ruleData.name;

  if (!variableName) {
    return {
      passed: false,
    };
  }

  const body = ast.program.body;

  for (const node of body) {

    if (node.type !== "VariableDeclaration") {
      continue;
    }

    for (const declaration of node.declarations) {

      if (
        declaration.id &&
        declaration.id.type === "Identifier" &&
        declaration.id.name === variableName
      ) {

        const init = declaration.init;

        if (!init) {
          return {
            passed: false,
          };
        }

        if (init.type === "TemplateLiteral") {
          return {
            passed: true,
          };
        }

        return {
          passed: false,
        };
      }
    }
  }

  return {
    passed: false,
  };
}

function typeConversion(ast, ruleData) {
    const name = String(ruleData.name ?? "").trim();
    const conversion = String(
        ruleData.conversion ?? ""
    ).trim();

    const body = ast?.program?.body;

    if (!name || !conversion || !Array.isArray(body)) {
        return { passed: false };
    }

    // ช่องเพิ่มเติมเป็น optional
    // เพื่อรองรับเงื่อนไขเก่าที่มีเพียง name และ conversion
    const kind = String(ruleData.kind ?? "").trim();
    const source = String(ruleData.source ?? "").trim();

    const hasValue =
        ruleData.value !== undefined &&
        ruleData.value !== null;

    const hasRadix =
        ruleData.radix !== undefined &&
        ruleData.radix !== null &&
        String(ruleData.radix).trim() !== "";

    if (
        kind &&
        !["let", "const", "var"].includes(kind)
    ) {
        return { passed: false };
    }

    for (const statement of body) {
        if (statement.type !== "VariableDeclaration") {
            continue;
        }

        for (const declaration of statement.declarations) {
            if (
                declaration.id?.type !== "Identifier" ||
                declaration.id.name !== name
            ) {
                continue;
            }

            if (kind && statement.kind !== kind) {
                return { passed: false };
            }

            const init = declaration.init;

            if (init?.type !== "CallExpression") {
                return { passed: false };
            }

            const args = init.arguments ?? [];
            const callee = init.callee;

            // ==================================
            // เมธอด source.toString()
            // ==================================

            if (conversion === "toString") {
                if (
                    !source ||
                    hasValue ||
                    hasRadix ||
                    callee?.type !== "MemberExpression" ||
                    callee.computed ||
                    callee.object?.type !== "Identifier" ||
                    callee.object.name !== source ||
                    callee.property?.type !== "Identifier" ||
                    callee.property.name !== "toString" ||
                    args.length !== 0
                ) {
                    return { passed: false };
                }

                return { passed: true };
            }

            // ==================================
            // ฟังก์ชัน Number(), parseInt() ฯลฯ
            // ==================================

            if (
                callee?.type !== "Identifier" ||
                callee.name !== conversion
            ) {
                return { passed: false };
            }

            // source ใช้เฉพาะ toString ในกฎนี้
            if (source) {
                return { passed: false };
            }

            // หากกำหนด value ต้องส่ง String โดยตรง
            if (hasValue) {
                if (
                    args[0]?.type !== "StringLiteral" ||
                    args[0].value !== String(ruleData.value)
                ) {
                    return { passed: false };
                }
            }

            // ตรวจฐานเลขเมื่อแอดมินระบุ
            if (hasRadix) {
                const radix = Number(ruleData.radix);

                if (
                    conversion !== "parseInt" ||
                    !Number.isInteger(radix) ||
                    radix < 2 ||
                    radix > 36 ||
                    args[1]?.type !== "NumericLiteral" ||
                    args[1].value !== radix
                ) {
                    return { passed: false };
                }
            }

            // เมื่อระบุข้อความต้นทาง ให้ตรวจจำนวน
            // อาร์กิวเมนต์ของฟังก์ชันในบทเรียนด้วย
            if (hasValue) {
                if (
                    (conversion === "Number" ||
                        conversion === "parseFloat") &&
                    args.length !== 1
                ) {
                    return { passed: false };
                }

                if (
                    conversion === "parseInt" &&
                    args.length !== (hasRadix ? 2 : 1)
                ) {
                    return { passed: false };
                }
            }

            return { passed: true };
        }
    }

    return { passed: false };
}

function jsOutputLegacy(ast, ruleData) {

  const expectedValue = ruleData.value;

  if (expectedValue === undefined || expectedValue === null) {
    return {
      passed: false,
    };
  }

  function checkNode(node) {

    if (!node || typeof node !== "object") {
      return false;
    }

    // ตรวจสอบ CallExpression
    if (node.type === "CallExpression") {

      const callee = node.callee;

      // ตรวจสอบว่าเป็น console.log(...)
      if (
        callee &&
        callee.type === "MemberExpression" &&
        callee.object &&
        callee.object.type === "Identifier" &&
        callee.object.name === "console" &&
        callee.property &&
        callee.property.type === "Identifier" &&
        callee.property.name === "log"
      ) {

        // ต้องมี argument อย่างน้อย 1 ตัว
        if (!node.arguments || node.arguments.length === 0) {
          return false;
        }

        const argument = node.arguments[0];

        // ตรวจสอบ StringLiteral
        if (
          argument.type === "StringLiteral" &&
          String(argument.value) === String(expectedValue)
        ) {
          return true;
        }

        // รองรับ NumericLiteral
        if (
          argument.type === "NumericLiteral" &&
          String(argument.value) === String(expectedValue)
        ) {
          return true;
        }

        // รองรับ BooleanLiteral
        if (
          argument.type === "BooleanLiteral" &&
          String(argument.value) === String(expectedValue)
        ) {
          return true;
        }
      }
    }

    // ตรวจสอบ node ลูก
    for (const key of Object.keys(node)) {

      const value = node[key];

      if (Array.isArray(value)) {

        for (const child of value) {

          if (checkNode(child)) {
            return true;
          }

        }

      } else if (
        value &&
        typeof value === "object" &&
        value.type
      ) {

        if (checkNode(value)) {
          return true;
        }

      }

    }

    return false;
  }

  return {
    passed: checkNode(ast),
  };
}

function inputLegacy(ast, ruleData) {

  
  const expectedMethod = ruleData.method;

  if (!expectedMethod) {
    return {
      passed: false,
    };
  }

  function checkNode(node) {

    if (!node || typeof node !== "object") {
      return false;
    }

    // ตรวจสอบ CallExpression
    if (node.type === "CallExpression") {

      const callee = node.callee;

      if (
        callee &&
        callee.type === "Identifier" &&
        callee.name === expectedMethod
      ) {
        return true;
      }
    }

    // ตรวจสอบ node ลูก
    for (const key of Object.keys(node)) {

      const value = node[key];

      if (Array.isArray(value)) {

        for (const child of value) {

          if (checkNode(child)) {
            return true;
          }

        }

      } else if (
        value &&
        typeof value === "object" &&
        value.type
      ) {

        if (checkNode(value)) {
          return true;
        }

      }

    }

    return false;
  }

  return {
    passed: checkNode(ast),
  };
}

function ifElse(ast, ruleData) {

  console.log("========== IF ELSE RULE ==========");
  console.log("Rule Data:", ruleData);

  function checkNode(node) {

    if (!node || typeof node !== "object") {
      return false;
    }

    if (node.type === "IfStatement") {

      console.log("Found IfStatement");
      console.log(
        "Has Else:",
        !!node.alternate
      );

      // ต้องมี else เท่านั้นจึงผ่าน
      if (node.alternate) {
        console.log("IF ELSE FOUND");
        return true;
      }

      console.log("IF WITHOUT ELSE");
    }

    for (const key of Object.keys(node)) {

      const value = node[key];

      if (Array.isArray(value)) {

        for (const child of value) {

          if (checkNode(child)) {
            return true;
          }

        }

      } else if (
        value &&
        typeof value === "object" &&
        value.type
      ) {

        if (checkNode(value)) {
          return true;
        }

      }

    }

    return false;
  }

  const passed = checkNode(ast);

  console.log("IF ELSE RESULT:", passed);

  return {
    passed,
  };
}

function switchStatement(ast, ruleData) {

  function checkNode(node) {

    if (!node || typeof node !== "object") {
      return false;
    }

    // ตรวจสอบ SwitchStatement
    if (node.type === "SwitchStatement") {
      return true;
    }

    // ตรวจสอบ node ลูก
    for (const key of Object.keys(node)) {

      const value = node[key];

      if (Array.isArray(value)) {

        for (const child of value) {

          if (checkNode(child)) {
            return true;
          }

        }

      } else if (
        value &&
        typeof value === "object" &&
        value.type
      ) {

        if (checkNode(value)) {
          return true;
        }

      }

    }

    return false;
  }

  return {
    passed: checkNode(ast),
  };
}

function forStatement(ast, ruleData) {
  function checkNode(node) {
    if (!node || typeof node !== "object") {
      return false;
    }

    // ตรวจสอบ ForStatement
    if (node.type === "ForStatement") {
      return true;
    }

    // ตรวจสอบ node ลูก
    for (const key of Object.keys(node)) {
      const value = node[key];

      if (Array.isArray(value)) {
        for (const child of value) {
          if (checkNode(child)) {
            return true;
          }
        }
      } else if (
        value &&
        typeof value === "object" &&
        value.type
      ) {
        if (checkNode(value)) {
          return true;
        }
      }
    }

    return false;
  }

  return {
    passed: checkNode(ast),
  };
}

function whileStatement(ast, ruleData) {
  function checkNode(node) {
    if (!node || typeof node !== "object") {
      return false;
    }

    // ตรวจสอบ WhileStatement
    if (node.type === "WhileStatement") {
      return true;
    }

    // ตรวจสอบ node ลูก
    for (const key of Object.keys(node)) {
      const value = node[key];

      if (Array.isArray(value)) {
        for (const child of value) {
          if (checkNode(child)) {
            return true;
          }
        }
      } else if (
        value &&
        typeof value === "object" &&
        value.type
      ) {
        if (checkNode(value)) {
          return true;
        }
      }
    }

    return false;
  }

  return {
    passed: checkNode(ast),
  };
}

function functionStatement(ast, ruleData) {
  function checkNode(node) {
    if (!node || typeof node !== "object") {
      return false;
    }

    // Function Declaration
    if (node.type === "FunctionDeclaration") {
      return true;
    }

    // Function Expression
    if (node.type === "FunctionExpression") {
      return true;
    }

    // Arrow Function
    if (node.type === "ArrowFunctionExpression") {
      return true;
    }

    // ตรวจสอบ node ลูก
    for (const key of Object.keys(node)) {
      const value = node[key];

      if (Array.isArray(value)) {
        for (const child of value) {
          if (checkNode(child)) {
            return true;
          }
        }
      } else if (
        value &&
        typeof value === "object" &&
        value.type
      ) {
        if (checkNode(value)) {
          return true;
        }
      }
    }

    return false;
  }

  return {
    passed: checkNode(ast),
  };
}

// ==========================================
// ตรวจค่าที่เขียนโดยตรงและชนิดข้อมูล
// ใช้ร่วมกันสำหรับกฎใหม่สองข้อ
// ==========================================

function matchesDirectValue(node, ruleData) {
    if (!node || ruleData.value === undefined) {
        return false;
    }

    const expectedType = ruleData.type;
    const expectedValue = ruleData.value;

    if (expectedType === "string") {
        return (
            node.type === "StringLiteral" &&
            node.value === String(expectedValue)
        );
    }

    if (expectedType === "number") {
        const text = String(expectedValue).trim();

        if (text === "") {
            return false;
        }

        const expectedNumber = Number(text);

        if (!Number.isFinite(expectedNumber)) {
            return false;
        }

        let actualNumber;

        if (node.type === "NumericLiteral") {
            actualNumber = node.value;
        } else if (
            node.type === "UnaryExpression" &&
            (node.operator === "-" || node.operator === "+") &&
            node.argument?.type === "NumericLiteral"
        ) {
            actualNumber =
                node.operator === "-"
                    ? -node.argument.value
                    : node.argument.value;
        } else {
            return false;
        }

        return actualNumber === expectedNumber;
    }

    if (expectedType === "boolean") {
        const text = String(expectedValue).trim();

        if (text !== "true" && text !== "false") {
            return false;
        }

        return (
            node.type === "BooleanLiteral" &&
            node.value === (text === "true")
        );
    }

    return false;
}

// ==========================================
// ตรวจคำประกาศตัวแปรและค่าเริ่มต้น
// ==========================================

function variableDeclaration(ast, ruleData) {
    const name = String(ruleData.name ?? "").trim();
    const kind = String(ruleData.kind ?? "").trim();

    if (
        !name ||
        !["let", "const", "var"].includes(kind)
    ) {
        return { passed: false };
    }

    const body = ast?.program?.body;

    if (!Array.isArray(body)) {
        return { passed: false };
    }

    // ใช้คำประกาศแรกของตัวแปรชื่อนี้
    for (const statement of body) {
        if (statement.type !== "VariableDeclaration") {
            continue;
        }

        for (const declaration of statement.declarations) {
            if (
                declaration.id?.type === "Identifier" &&
                declaration.id.name === name
            ) {
                return {
                    passed:
                        statement.kind === kind &&
                        matchesDirectValue(
                            declaration.init,
                            ruleData
                        )
                };
            }
        }
    }

    return { passed: false };
}

// ==========================================
// ตรวจการกำหนดค่าใหม่หลังประกาศตัวแปร
// ==========================================

function variableAssignment(ast, ruleData) {
    const name = String(ruleData.name ?? "").trim();
    const body = ast?.program?.body;

    if (!name || !Array.isArray(body)) {
        return { passed: false };
    }

    let declarationKind = null;

    for (const statement of body) {
        if (statement.type === "VariableDeclaration") {
            for (const declaration of statement.declarations) {
                if (
                    declaration.id?.type === "Identifier" &&
                    declaration.id.name === name
                ) {
                    // การประกาศซ้ำไม่ถือเป็นการกำหนดค่าใหม่
                    if (declarationKind !== null) {
                        return { passed: false };
                    }

                    declarationKind = statement.kind;
                }
            }

            continue;
        }

        if (
            declarationKind !== "let" &&
            declarationKind !== "var"
        ) {
            continue;
        }

        if (statement.type !== "ExpressionStatement") {
            continue;
        }

        const expression = statement.expression;

        if (
            expression?.type === "AssignmentExpression" &&
            expression.operator === "=" &&
            expression.left?.type === "Identifier" &&
            expression.left.name === name &&
            matchesDirectValue(
                expression.right,
                ruleData
            )
        ) {
            return { passed: true };
        }
    }

    return { passed: false };
}
// ==========================================
// ตรวจรูปแบบ Template Literal
//
// value ของแอดมิน:
// สวัสดี ${userName}!
//
// ใช้ \n ในช่องแอดมินเพื่อแทนบรรทัดใหม่จริง
// รองรับการแทรก Identifier เช่น ${userName}
// ==========================================

function templateLiteralEquals(ast, ruleData) {
    const name = String(ruleData.name ?? "").trim();
    const kind = String(ruleData.kind ?? "").trim();

    if (
        !name ||
        !["let", "const", "var"].includes(kind) ||
        typeof ruleData.value !== "string"
    ) {
        return { passed: false };
    }

    const body = ast?.program?.body;

    if (!Array.isArray(body)) {
        return { passed: false };
    }

    // ปรับ CRLF ให้เป็น LF
    function normalizeNewlines(value) {
        return String(value).replace(/\r\n?/g, "\n");
    }

    // ช่องแอดมินใช้ข้อความ \n แทนบรรทัดใหม่จริง
    const expectedPattern = normalizeNewlines(
        ruleData.value
    ).replace(/\\n/g, "\n");

    let expectedTemplate;

    try {
        const babelParser = require("@babel/parser");

        expectedTemplate = babelParser.parseExpression(
            "`" + expectedPattern + "`"
        );
    } catch {
        return { passed: false };
    }

    if (
        expectedTemplate.type !== "TemplateLiteral" ||
        expectedTemplate.expressions.some(
            expression => expression.type !== "Identifier"
        )
    ) {
        return { passed: false };
    }

    // ใช้คำประกาศแรกของตัวแปรชื่อนี้
    for (const statement of body) {
        if (statement.type !== "VariableDeclaration") {
            continue;
        }

        for (const declaration of statement.declarations) {
            if (
                declaration.id?.type !== "Identifier" ||
                declaration.id.name !== name
            ) {
                continue;
            }

            const actualTemplate = declaration.init;

            if (
                statement.kind !== kind ||
                actualTemplate?.type !== "TemplateLiteral"
            ) {
                return { passed: false };
            }

            if (
                actualTemplate.quasis.length !==
                    expectedTemplate.quasis.length ||
                actualTemplate.expressions.length !==
                    expectedTemplate.expressions.length
            ) {
                return { passed: false };
            }

            // เปรียบเทียบข้อความตามที่เขียนจริง
            // จึงแยกการกด Enter ออกจากการเขียน \n ได้
            for (
                let index = 0;
                index < expectedTemplate.quasis.length;
                index++
            ) {
                const actualText = normalizeNewlines(
                    actualTemplate.quasis[index].value.raw
                );

                const expectedText = normalizeNewlines(
                    expectedTemplate.quasis[index].value.raw
                );

                if (actualText !== expectedText) {
                    return { passed: false };
                }
            }

            // เปรียบเทียบชื่อตัวแปรที่แทรกตามลำดับ
            for (
                let index = 0;
                index < expectedTemplate.expressions.length;
                index++
            ) {
                const actualExpression =
                    actualTemplate.expressions[index];

                const expectedExpression =
                    expectedTemplate.expressions[index];

                if (
                    actualExpression.type !== "Identifier" ||
                    actualExpression.name !==
                        expectedExpression.name
                ) {
                    return { passed: false };
                }
            }

            return { passed: true };
        }
    }

    return { passed: false };
}
// ==========================================
// Output: console.log / document.write / alert
// ==========================================

function jsOutput(ast, ruleData) {
    const method = String(
        ruleData.method ?? ""
    ).trim();

    const positionText = String(
        ruleData.position ?? ""
    ).trim();

    // เงื่อนไขเก่า: ใช้พฤติกรรมเดิม
    if (!method && !positionText) {
        return jsOutputLegacy(ast, ruleData);
    }

    const expectedMethod = method || "console.log";

    if (
        !["console.log", "document.write", "alert"]
            .includes(expectedMethod) ||
        ruleData.value === undefined ||
        ruleData.value === null
    ) {
        return { passed: false };
    }

    const body = ast?.program?.body;

    if (!Array.isArray(body)) {
        return { passed: false };
    }

    function getOutputMethod(call) {
        if (call?.type !== "CallExpression") {
            return null;
        }

        const callee = call.callee;

        if (
            callee?.type === "Identifier" &&
            callee.name === "alert"
        ) {
            return "alert";
        }

        if (
            callee?.type !== "MemberExpression" ||
            callee.computed ||
            callee.object?.type !== "Identifier" ||
            callee.property?.type !== "Identifier"
        ) {
            return null;
        }

        if (
            callee.object.name === "console" &&
            callee.property.name === "log"
        ) {
            return "console.log";
        }

        if (
            callee.object.name === "document" &&
            callee.property.name === "write"
        ) {
            return "document.write";
        }

        return null;
    }

    // นับเฉพาะคำสั่งแสดงผลเดี่ยวระดับบนสุด
    // ของทั้งสามวิธีรวมกันตามลำดับที่ปรากฏ
    const outputs = [];

    for (const statement of body) {
        if (statement.type !== "ExpressionStatement") {
            continue;
        }

        const call = statement.expression;
        const actualMethod = getOutputMethod(call);

        if (actualMethod) {
            outputs.push({
                method: actualMethod,
                call
            });
        }
    }

    function matchesOutput(output) {
        if (
            !output ||
            output.method !== expectedMethod
        ) {
            return false;
        }

        const args = output.call.arguments ?? [];

        // โหมดใหม่ตรวจ String โดยตรงเพียงหนึ่งค่า
        return (
            args.length === 1 &&
            args[0].type === "StringLiteral" &&
            args[0].value === String(ruleData.value)
        );
    }

    if (positionText) {
        const position = Number(positionText);

        if (
            !Number.isInteger(position) ||
            position < 1
        ) {
            return { passed: false };
        }

        return {
            passed: matchesOutput(outputs[position - 1])
        };
    }

    return {
        passed: outputs.some(matchesOutput)
    };
}

// ==========================================
// Input: ตรวจ prompt ที่เก็บค่าในตัวแปร
// ==========================================

function input(ast, ruleData) {
    const hasField = (key) =>
        ruleData[key] !== undefined &&
        ruleData[key] !== null;

    const hasNonEmptyField = (key) =>
        hasField(key) &&
        String(ruleData[key]).trim() !== "";

    const usesExtendedRule =
        [
            "name",
            "kind",
            "argument_count",
            "position"
        ].some(hasNonEmptyField) ||
        hasField("message") ||
        hasField("default_value");

    // เงื่อนไขเก่าที่ระบุเฉพาะ method
    if (!usesExtendedRule) {
        return inputLegacy(ast, ruleData);
    }

    const method = String(
        ruleData.method ?? ""
    ).trim();

    const name = String(
        ruleData.name ?? ""
    ).trim();

    const kind = String(
        ruleData.kind ?? ""
    ).trim();

    const body = ast?.program?.body;

    if (
        method !== "prompt" ||
        !name ||
        !Array.isArray(body)
    ) {
        return { passed: false };
    }

    if (
        kind &&
        !["let", "const", "var"].includes(kind)
    ) {
        return { passed: false };
    }

    let argumentCount = null;

    if (hasNonEmptyField("argument_count")) {
        argumentCount = Number(ruleData.argument_count);

        if (![1, 2].includes(argumentCount)) {
            return { passed: false };
        }
    }

    let position = null;

    if (hasNonEmptyField("position")) {
        position = Number(ruleData.position);

        if (
            !Number.isInteger(position) ||
            position < 1
        ) {
            return { passed: false };
        }
    }

    if (
        hasField("default_value") &&
        argumentCount === 1
    ) {
        return { passed: false };
    }

    // เก็บเฉพาะ prompt ที่เป็นค่าเริ่มต้น
    // ของตัวแปรระดับบนสุด
    const inputs = [];

    for (const statement of body) {
        if (statement.type !== "VariableDeclaration") {
            continue;
        }

        for (const declaration of statement.declarations) {
            const init = declaration.init;

            if (
                init?.type === "CallExpression" &&
                init.callee?.type === "Identifier" &&
                init.callee.name === "prompt"
            ) {
                inputs.push({
                    kind: statement.kind,
                    declaration,
                    call: init
                });
            }
        }
    }

    function matchesInput(item) {
        if (
            !item ||
            item.declaration.id?.type !== "Identifier" ||
            item.declaration.id.name !== name
        ) {
            return false;
        }

        if (kind && item.kind !== kind) {
            return false;
        }

        const args = item.call.arguments ?? [];

        if (
            argumentCount !== null &&
            args.length !== argumentCount
        ) {
            return false;
        }

        if (hasField("message")) {
            if (
                args[0]?.type !== "StringLiteral" ||
                args[0].value !== String(ruleData.message)
            ) {
                return false;
            }
        }

        if (hasField("default_value")) {
            if (
                args[1]?.type !== "StringLiteral" ||
                args[1].value !==
                    String(ruleData.default_value)
            ) {
                return false;
            }
        }

        return true;
    }

    if (position !== null) {
        return {
            passed: matchesInput(inputs[position - 1])
        };
    }

    // ใช้คำประกาศแรกของตัวแปรชื่อนี้
    const firstNamedInput = inputs.find(
        item =>
            item.declaration.id?.type === "Identifier" &&
            item.declaration.id.name === name
    );

    return {
        passed: matchesInput(firstNamedInput)
    };
}

// ==========================================
// ตรวจเงื่อนไขและข้อความภายในแต่ละแขนง
// ==========================================

function ifBranch(ast, ruleData) {
    const body = ast?.program?.body;
    const ifPosition = Number(ruleData.if_position);
    const branch = String(ruleData.branch ?? "").trim();
    const method = String(ruleData.method ?? "").trim();

    if (
        !Array.isArray(body) ||
        !Number.isInteger(ifPosition) ||
        ifPosition < 1 ||
        !["if", "else_if", "else"].includes(branch) ||
        !["console.log", "document.write", "alert"]
            .includes(method) ||
        ruleData.value === undefined ||
        ruleData.value === null
    ) {
        return { passed: false };
    }

    // นับเฉพาะ if ระดับบนสุด
    const ifStatements = body.filter(
        statement => statement.type === "IfStatement"
    );

    const rootIf = ifStatements[ifPosition - 1];

    if (!rootIf) {
        return { passed: false };
    }

    let selectedCondition = null;
    let selectedBody = null;

    if (branch === "if") {
        selectedCondition = rootIf.test;
        selectedBody = rootIf.consequent;
    }

    if (branch === "else_if") {
        const branchIndex = Number(ruleData.branch_index);

        if (
            !Number.isInteger(branchIndex) ||
            branchIndex < 1
        ) {
            return { passed: false };
        }

        let current = rootIf.alternate;
        let currentIndex = 1;

        while (current?.type === "IfStatement") {
            if (currentIndex === branchIndex) {
                selectedCondition = current.test;
                selectedBody = current.consequent;
                break;
            }

            current = current.alternate;
            currentIndex++;
        }
    }

    if (branch === "else") {
        let current = rootIf;

        // เดินผ่าน else if จนถึง else สุดท้าย
        while (current.alternate?.type === "IfStatement") {
            current = current.alternate;
        }

        selectedBody = current.alternate;
    }

    // ทุกแขนงที่ตรวจต้องมีวงเล็บปีกกา
    if (selectedBody?.type !== "BlockStatement") {
        return { passed: false };
    }

    if (branch !== "else") {
        const condition = String(
            ruleData.condition ?? ""
        ).trim();

        if (!condition) {
            return { passed: false };
        }

        let expectedCondition;

        try {
            const babelParser = require("@babel/parser");

            expectedCondition = babelParser.parseExpression(
                condition
            );
        } catch {
            return { passed: false };
        }

        // ตัดข้อมูลตำแหน่งและรูปแบบการเขียนออก
        // เช่น ตำแหน่งบรรทัด ชนิดอัญประกาศ และวงเล็บเสริม
        const ignoredKeys = new Set([
            "start",
            "end",
            "loc",
            "range",
            "extra",
            "leadingComments",
            "trailingComments",
            "innerComments",
            "comments",
            "tokens",
            "errors"
        ]);

        function normalizeNode(value) {
            if (Array.isArray(value)) {
                return value.map(normalizeNode);
            }

            if (value && typeof value === "object") {
                const result = {};

                for (const key of Object.keys(value).sort()) {
                    if (
                        ignoredKeys.has(key) ||
                        value[key] === undefined
                    ) {
                        continue;
                    }

                    result[key] = normalizeNode(value[key]);
                }

                return result;
            }

            return value;
        }

        const actual = JSON.stringify(
            normalizeNode(selectedCondition)
        );

        const expected = JSON.stringify(
            normalizeNode(expectedCondition)
        );

        if (actual !== expected) {
            return { passed: false };
        }
    }

    function matchesMethod(call) {
        if (call?.type !== "CallExpression") {
            return false;
        }

        const callee = call.callee;

        if (method === "alert") {
            return (
                callee?.type === "Identifier" &&
                callee.name === "alert"
            );
        }

        const [objectName, propertyName] = method.split(".");

        return (
            callee?.type === "MemberExpression" &&
            !callee.computed &&
            callee.object?.type === "Identifier" &&
            callee.object.name === objectName &&
            callee.property?.type === "Identifier" &&
            callee.property.name === propertyName
        );
    }

    // ตรวจเฉพาะคำสั่งแสดงผลที่อยู่โดยตรงในแขนง
    // ไม่ค้นเข้าไปใน if หรือ function ที่ซ้อนอยู่
    const passed = selectedBody.body.some(statement => {
        if (statement.type !== "ExpressionStatement") {
            return false;
        }

        const call = statement.expression;

        if (!matchesMethod(call)) {
            return false;
        }

        const args = call.arguments ?? [];

        return (
            args.length === 1 &&
            args[0].type === "StringLiteral" &&
            args[0].value === String(ruleData.value)
        );
    });

    return { passed };
}

// ==========================================
// ตรวจแต่ละกรณีภายใน switch
// ==========================================

function switchCase(ast, ruleData) {
    const body = ast?.program?.body;

    const switchPosition = Number(
        ruleData.switch_position
    );

    const casePosition = Number(
        ruleData.case_position
    );

    const name = String(ruleData.name ?? "").trim();
    const branch = String(ruleData.branch ?? "").trim();
    const method = String(ruleData.method ?? "").trim();

    if (
        !Array.isArray(body) ||
        !Number.isInteger(switchPosition) ||
        switchPosition < 1 ||
        !Number.isInteger(casePosition) ||
        casePosition < 1 ||
        !name ||
        !["case", "default"].includes(branch) ||
        !["console.log", "document.write", "alert"]
            .includes(method) ||
        ruleData.value === undefined ||
        ruleData.value === null
    ) {
        return { passed: false };
    }

    // นับเฉพาะ switch ระดับบนสุด
    const switches = body.filter(
        statement => statement.type === "SwitchStatement"
    );

    const selectedSwitch = switches[switchPosition - 1];

    if (
        selectedSwitch?.discriminant?.type !== "Identifier" ||
        selectedSwitch.discriminant.name !== name
    ) {
        return { passed: false };
    }

    const cases = selectedSwitch.cases ?? [];
    const selectedCase = cases[casePosition - 1];

    if (!selectedCase) {
        return { passed: false };
    }

    if (branch === "default") {
        if (
            selectedCase.test !== null ||
            casePosition !== cases.length
        ) {
            return { passed: false };
        }
    } else {
        if (!selectedCase.test) {
            return { passed: false };
        }

        const caseType = String(
            ruleData.case_type ?? ""
        ).trim();

        if (
            !["number", "string", "boolean"].includes(caseType) ||
            ruleData.case_value === undefined ||
            ruleData.case_value === null
        ) {
            return { passed: false };
        }

        // ใช้ helper ที่เพิ่มไว้ในบทตัวแปร
        if (
            !matchesDirectValue(selectedCase.test, {
                type: caseType,
                value: ruleData.case_value
            })
        ) {
            return { passed: false };
        }
    }

    const breakSetting = ruleData.require_break;

    // กำหนดค่าให้ชัดเจน ไม่ใช้ Boolean("false")
    if (
        ![true, false, "true", "false"]
            .includes(breakSetting)
    ) {
        return { passed: false };
    }

    const requireBreak =
        breakSetting === true ||
        breakSetting === "true";

    const statements = selectedCase.consequent ?? [];

    function matchesMethod(call) {
        if (call?.type !== "CallExpression") {
            return false;
        }

        const callee = call.callee;

        if (method === "alert") {
            return (
                callee?.type === "Identifier" &&
                callee.name === "alert"
            );
        }

        const [objectName, propertyName] = method.split(".");

        return (
            callee?.type === "MemberExpression" &&
            !callee.computed &&
            callee.object?.type === "Identifier" &&
            callee.object.name === objectName &&
            callee.property?.type === "Identifier" &&
            callee.property.name === propertyName
        );
    }

    function isExpectedOutput(statement) {
        if (statement?.type !== "ExpressionStatement") {
            return false;
        }

        const call = statement.expression;

        if (!matchesMethod(call)) {
            return false;
        }

        const args = call.arguments ?? [];

        return (
            args.length === 1 &&
            args[0].type === "StringLiteral" &&
            args[0].value === String(ruleData.value)
        );
    }

    const outputIndex = statements.findIndex(
        isExpectedOutput
    );

    if (outputIndex < 0) {
        return { passed: false };
    }

    // ป้องกันคำสั่งแสดงผลที่อยู่หลัง break
    const hasBreakBeforeOutput = statements
        .slice(0, outputIndex)
        .some(statement =>
            statement.type === "BreakStatement" &&
            statement.label === null
        );

    if (hasBreakBeforeOutput) {
        return { passed: false };
    }

    if (requireBreak) {
        const lastIndex = statements.length - 1;
        const lastStatement = statements[lastIndex];

        if (
            lastStatement?.type !== "BreakStatement" ||
            lastStatement.label !== null ||
            outputIndex >= lastIndex
        ) {
            return { passed: false };
        }
    }

    return { passed: true };
}

// ==========================================
// ตรวจโครงสร้าง for และการแสดงตัวแปรนับ
// ==========================================

function forStructure(ast, ruleData) {
    const body = ast?.program?.body;

    const position = Number(ruleData.for_position);
    const name = String(ruleData.name ?? "").trim();
    const kind = String(ruleData.kind ?? "").trim();
    const condition = String(
        ruleData.condition ?? ""
    ).trim();
    const update = String(
        ruleData.update ?? ""
    ).trim();

    if (
        !Array.isArray(body) ||
        !Number.isInteger(position) ||
        position < 1 ||
        !name ||
        !["let", "var"].includes(kind) ||
        !condition ||
        !update ||
        ruleData.method !== "console.log" ||
        ruleData.start === undefined ||
        ruleData.start === null ||
        String(ruleData.start).trim() === ""
    ) {
        return { passed: false };
    }

    const loops = body.filter(
        statement => statement.type === "ForStatement"
    );

    const loop = loops[position - 1];

    if (!loop) {
        return { passed: false };
    }

    // ส่วนเริ่มต้นต้องประกาศตัวแปรนับหนึ่งตัว
    if (
        loop.init?.type !== "VariableDeclaration" ||
        loop.init.kind !== kind ||
        loop.init.declarations.length !== 1
    ) {
        return { passed: false };
    }

    const declaration = loop.init.declarations[0];

    if (
        declaration.id?.type !== "Identifier" ||
        declaration.id.name !== name ||
        !matchesDirectValue(declaration.init, {
            type: "number",
            value: ruleData.start
        })
    ) {
        return { passed: false };
    }

    let expectedCondition;
    let expectedUpdate;

    try {
        const babelParser = require("@babel/parser");

        expectedCondition = babelParser.parseExpression(
            condition
        );

        expectedUpdate = babelParser.parseExpression(
            update
        );
    } catch {
        return { passed: false };
    }

    // กฎนี้รองรับเงื่อนไข:
    // ตัวแปรนับ <, <=, > หรือ >= ตัวเลข
    function getNumericLiteral(node) {
        if (node?.type === "NumericLiteral") {
            return node.value;
        }

        if (
            node?.type === "UnaryExpression" &&
            ["+", "-"].includes(node.operator) &&
            node.argument?.type === "NumericLiteral"
        ) {
            return node.operator === "-"
                ? -node.argument.value
                : node.argument.value;
        }

        return null;
    }

    if (
        expectedCondition.type !== "BinaryExpression" ||
        !["<", "<=", ">", ">="]
            .includes(expectedCondition.operator) ||
        expectedCondition.left?.type !== "Identifier" ||
        expectedCondition.left.name !== name
    ) {
        return { passed: false };
    }

    const limit = getNumericLiteral(
        expectedCondition.right
    );

    const start = Number(ruleData.start);

    if (
        limit === null ||
        !Number.isSafeInteger(limit) ||
        !Number.isSafeInteger(start)
    ) {
        return { passed: false };
    }

    // รองรับ i++, ++i, i-- และ --i
    if (
        expectedUpdate.type !== "UpdateExpression" ||
        !["++", "--"].includes(expectedUpdate.operator) ||
        expectedUpdate.argument?.type !== "Identifier" ||
        expectedUpdate.argument.name !== name
    ) {
        return { passed: false };
    }

    // ป้องกันการตั้งกฎที่นับสวนทางกับเงื่อนไข
    const increasing = expectedUpdate.operator === "++";

    if (
        increasing &&
        !["<", "<="].includes(expectedCondition.operator)
    ) {
        return { passed: false };
    }

    if (
        !increasing &&
        ![">", ">="].includes(expectedCondition.operator)
    ) {
        return { passed: false };
    }

    const ignoredKeys = new Set([
        "start",
        "end",
        "loc",
        "range",
        "extra",
        "leadingComments",
        "trailingComments",
        "innerComments",
        "comments",
        "tokens",
        "errors"
    ]);

    function normalizeNode(value) {
        if (Array.isArray(value)) {
            return value.map(normalizeNode);
        }

        if (value && typeof value === "object") {
            const result = {};

            for (const key of Object.keys(value).sort()) {
                if (
                    ignoredKeys.has(key) ||
                    value[key] === undefined
                ) {
                    continue;
                }

                result[key] = normalizeNode(value[key]);
            }

            return result;
        }

        return value;
    }

    function sameExpression(actual, expected) {
        return (
            JSON.stringify(normalizeNode(actual)) ===
            JSON.stringify(normalizeNode(expected))
        );
    }

    if (
        !sameExpression(loop.test, expectedCondition) ||
        !sameExpression(loop.update, expectedUpdate)
    ) {
        return { passed: false };
    }

    // ต้องมีปีกกา และมีเพียง console.log(ตัวแปรนับ)
    if (
        loop.body?.type !== "BlockStatement" ||
        loop.body.body.length !== 1
    ) {
        return { passed: false };
    }

    const statement = loop.body.body[0];

    if (statement.type !== "ExpressionStatement") {
        return { passed: false };
    }

    const call = statement.expression;
    const callee = call?.callee;
    const args = call?.arguments ?? [];

    const passed =
        call?.type === "CallExpression" &&
        callee?.type === "MemberExpression" &&
        !callee.computed &&
        callee.object?.type === "Identifier" &&
        callee.object.name === "console" &&
        callee.property?.type === "Identifier" &&
        callee.property.name === "log" &&
        args.length === 1 &&
        args[0].type === "Identifier" &&
        args[0].name === name;

    return { passed };
}

// ==========================================
// ตรวจคำประกาศก่อน while และโครงสร้างลูป
// ใช้ forStructure() จากบท for ช่วยตรวจ
// ==========================================

function whileStructure(ast, ruleData) {
    const body = ast?.program?.body;

    const position = Number(
        ruleData.while_position
    );

    if (
        !Array.isArray(body) ||
        !Number.isInteger(position) ||
        position < 1
    ) {
        return { passed: false };
    }

    // หา while ระดับบนสุด พร้อมตำแหน่งจริงใน body
    const loops = [];

    for (let index = 0; index < body.length; index++) {
        if (body[index].type === "WhileStatement") {
            loops.push({
                node: body[index],
                bodyIndex: index
            });
        }
    }

    const selected = loops[position - 1];

    if (!selected || selected.bodyIndex === 0) {
        return { passed: false };
    }

    const loop = selected.node;

    // คำสั่งก่อน while ต้องเป็นคำประกาศตัวแปร
    // ช่องว่าง บรรทัดว่าง และคอมเมนต์ไม่เป็นคำสั่ง AST
    const declaration = body[selected.bodyIndex - 1];

    if (
        declaration.type !== "VariableDeclaration" ||
        declaration.declarations.length !== 1
    ) {
        return { passed: false };
    }

    // ต้องมีปีกกา และมีสองคำสั่งเท่านั้น
    if (
        loop.body?.type !== "BlockStatement" ||
        loop.body.body.length !== 2
    ) {
        return { passed: false };
    }

    const outputStatement = loop.body.body[0];
    const updateStatement = loop.body.body[1];

    if (
        updateStatement.type !== "ExpressionStatement" ||
        updateStatement.expression?.type !== "UpdateExpression"
    ) {
        return { passed: false };
    }

    // สร้างโครงสร้างสำหรับตรวจเท่านั้น
    // ไม่แก้ AST ต้นฉบับ และไม่รันโค้ดผู้เรียน
    const equivalentForAst = {
        program: {
            body: [
                {
                    type: "ForStatement",
                    init: declaration,
                    test: loop.test,
                    update: updateStatement.expression,
                    body: {
                        type: "BlockStatement",
                        body: [outputStatement]
                    }
                }
            ]
        }
    };

    // ใช้กฎ for ตรวจชื่อ คำประกาศ ค่าเริ่มต้น
    // เงื่อนไข ทิศทางการเปลี่ยนค่า และ console.log
    return forStructure(equivalentForAst, {
        ...ruleData,
        for_position: 1
    });
}

// ==========================================
// Helpers สำหรับตรวจฟังก์ชัน
// ==========================================

function normalizeFunctionRuleAst(value) {
    const ignoredKeys = new Set([
        "start",
        "end",
        "loc",
        "range",
        "extra",
        "leadingComments",
        "trailingComments",
        "innerComments",
        "comments",
        "tokens",
        "errors"
    ]);

    if (Array.isArray(value)) {
        return value.map(normalizeFunctionRuleAst);
    }

    if (value && typeof value === "object") {
        const result = {};

        for (const key of Object.keys(value).sort()) {
            if (
                ignoredKeys.has(key) ||
                value[key] === undefined
            ) {
                continue;
            }

            result[key] = normalizeFunctionRuleAst(
                value[key]
            );
        }

        return result;
    }

    return value;
}

function sameFunctionRuleExpression(actual, expected) {
    return (
        JSON.stringify(normalizeFunctionRuleAst(actual)) ===
        JSON.stringify(normalizeFunctionRuleAst(expected))
    );
}

function matchesFunctionRuleMethod(call, method) {
    if (call?.type !== "CallExpression") {
        return false;
    }

    const callee = call.callee;

    if (method === "alert") {
        return (
            callee?.type === "Identifier" &&
            callee.name === "alert"
        );
    }

    if (
        !["console.log", "document.write"].includes(method)
    ) {
        return false;
    }

    const [objectName, propertyName] = method.split(".");

    return (
        callee?.type === "MemberExpression" &&
        !callee.computed &&
        callee.object?.type === "Identifier" &&
        callee.object.name === objectName &&
        callee.property?.type === "Identifier" &&
        callee.property.name === propertyName
    );
}

// ==========================================
// ตรวจคำประกาศและคำสั่งภายในฟังก์ชัน
// ==========================================

function functionStructure(ast, ruleData) {
    const body = ast?.program?.body;
    const name = String(ruleData.name ?? "").trim();
    const mode = String(ruleData.body_mode ?? "").trim();

    if (
        !Array.isArray(body) ||
        !name ||
        !["output", "return"].includes(mode)
    ) {
        return { passed: false };
    }

    const functions = body.filter(
        statement =>
            statement.type === "FunctionDeclaration" &&
            statement.id?.name === name
    );

    if (functions.length !== 1) {
        return { passed: false };
    }

    const fn = functions[0];

    if (fn.async || fn.generator) {
        return { passed: false };
    }

    const paramsText = String(
        ruleData.params ?? ""
    ).trim();

    const expectedParams = paramsText
        ? paramsText.split(",").map(value => value.trim())
        : [];

    if (
        expectedParams.some(value => value === "") ||
        fn.params.length !== expectedParams.length
    ) {
        return { passed: false };
    }

    for (let index = 0; index < expectedParams.length; index++) {
        if (
            fn.params[index].type !== "Identifier" ||
            fn.params[index].name !== expectedParams[index]
        ) {
            return { passed: false };
        }
    }

    if (
        fn.body?.type !== "BlockStatement" ||
        (fn.body.directives ?? []).length !== 0 ||
        fn.body.body.length !== 1
    ) {
        return { passed: false };
    }

    const statement = fn.body.body[0];

    if (mode === "output") {
        if (
            ruleData.value === undefined ||
            ruleData.value === null ||
            statement.type !== "ExpressionStatement"
        ) {
            return { passed: false };
        }

        const call = statement.expression;
        const method = String(
            ruleData.method ?? ""
        ).trim();

        if (!matchesFunctionRuleMethod(call, method)) {
            return { passed: false };
        }

        const args = call.arguments ?? [];

        return {
            passed:
                args.length === 1 &&
                args[0].type === "StringLiteral" &&
                args[0].value === String(ruleData.value)
        };
    }

    if (
        statement.type !== "ReturnStatement" ||
        !statement.argument
    ) {
        return { passed: false };
    }

    const expressionText = String(
        ruleData.return_expression ?? ""
    ).trim();

    if (!expressionText) {
        return { passed: false };
    }

    let expectedExpression;

    try {
        const babelParser = require("@babel/parser");

        expectedExpression = babelParser.parseExpression(
            expressionText
        );
    } catch {
        return { passed: false };
    }

    return {
        passed: sameFunctionRuleExpression(
            statement.argument,
            expectedExpression
        )
    };
}

// ==========================================
// ตรวจการเรียกใช้ฟังก์ชัน
// ==========================================

function functionCall(ast, ruleData) {
    const body = ast?.program?.body;
    const name = String(ruleData.name ?? "").trim();

    const mode = String(
        ruleData.call_mode ?? ""
    ).trim();

    if (
        !Array.isArray(body) ||
        !name ||
        !["statement", "variable"].includes(mode)
    ) {
        return { passed: false };
    }

    const declarations = body
        .map((statement, index) => ({
            statement,
            index
        }))
        .filter(
            item =>
                item.statement.type === "FunctionDeclaration" &&
                item.statement.id?.name === name
        );

    if (declarations.length !== 1) {
        return { passed: false };
    }

    const declarationIndex = declarations[0].index;

    if (
        declarations[0].statement.async ||
        declarations[0].statement.generator
    ) {
        return { passed: false };
    }

    const argsText = String(
        ruleData.arguments ?? ""
    ).trim();

    let expectedArguments;

    try {
        const babelParser = require("@babel/parser");

        const parsed = babelParser.parseExpression(
            "[" + argsText + "]"
        );

        expectedArguments = parsed.elements;

        if (
            expectedArguments.some(
                argument =>
                    !argument ||
                    argument.type === "SpreadElement"
            )
        ) {
            return { passed: false };
        }
    } catch {
        return { passed: false };
    }

    // นับการเรียกชื่อฟังก์ชันนี้โดยตรงทั่วทั้งโค้ด
    const calls = [];

    function visit(node) {
        if (!node || typeof node !== "object") {
            return;
        }

        if (
            (
                node.type === "CallExpression" ||
                node.type === "OptionalCallExpression"
            ) &&
            node.callee?.type === "Identifier" &&
            node.callee.name === name
        ) {
            calls.push(node);
        }

        for (const key of Object.keys(node)) {
            const value = node[key];

            if (Array.isArray(value)) {
                for (const child of value) {
                    if (child?.type) {
                        visit(child);
                    }
                }
            } else if (value?.type) {
                visit(value);
            }
        }
    }

    visit(ast);

    if (
        calls.length !== 1 ||
        calls[0].type !== "CallExpression"
    ) {
        return { passed: false };
    }

    const selectedCall = calls[0];

    if (
        !sameFunctionRuleExpression(
            selectedCall.arguments,
            expectedArguments
        )
    ) {
        return { passed: false };
    }

    let callIndex = -1;
    let resultName = "";

    if (mode === "statement") {
        callIndex = body.findIndex(
            statement =>
                statement.type === "ExpressionStatement" &&
                statement.expression === selectedCall
        );
    } else {
        const kind = String(
            ruleData.kind ?? ""
        ).trim();

        resultName = String(
            ruleData.result_name ?? ""
        ).trim();

        if (
            !["let", "const", "var"].includes(kind) ||
            !resultName
        ) {
            return { passed: false };
        }

        callIndex = body.findIndex(statement => {
            if (
                statement.type !== "VariableDeclaration" ||
                statement.kind !== kind ||
                statement.declarations.length !== 1
            ) {
                return false;
            }

            const declaration = statement.declarations[0];

            return (
                declaration.id?.type === "Identifier" &&
                declaration.id.name === resultName &&
                declaration.init === selectedCall
            );
        });
    }

    if (callIndex <= declarationIndex) {
        return { passed: false };
    }

    const outputSetting = ruleData.output_next;

    if (
        outputSetting !== undefined &&
        outputSetting !== null &&
        outputSetting !== "" &&
        ![true, false, "true", "false"]
            .includes(outputSetting)
    ) {
        return { passed: false };
    }

    const outputNext =
        outputSetting === true ||
        outputSetting === "true";

    if (!outputNext) {
        return { passed: true };
    }

    if (mode !== "variable") {
        return { passed: false };
    }

    const nextStatement = body[callIndex + 1];

    if (nextStatement?.type !== "ExpressionStatement") {
        return { passed: false };
    }

    const outputCall = nextStatement.expression;

    if (
        !matchesFunctionRuleMethod(
            outputCall,
            "console.log"
        )
    ) {
        return { passed: false };
    }

    const outputArgs = outputCall.arguments ?? [];

    return {
        passed:
            outputArgs.length === 1 &&
            outputArgs[0].type === "Identifier" &&
            outputArgs[0].name === resultName
    };
}

const rules = {

  js_variable_exists: variableExists,

  js_variable_not_exists: variableNotExists,

  js_variable_type: variableType,

  js_variable_operator: variableOperator,

  js_comparison: variableComparison,

  js_logical_operator: logicalOperator,

  js_template_literal: templateLiteral,

  js_type_conversion: typeConversion,

  js_output: jsOutput,

  js_input: input,

  js_if_else: ifElse,

  js_switch: switchStatement,

  js_for: forStatement,

  js_while: whileStatement,

  js_function: functionStatement,

  js_variable_declaration: variableDeclaration,

  js_variable_assignment: variableAssignment,

  js_template_literal_equals: templateLiteralEquals,

  js_if_branch: ifBranch,

  js_switch_case: switchCase,

  js_for_structure: forStructure,

  js_while_structure: whileStructure,

  js_function_structure: functionStructure,

  js_function_call: functionCall,

};



module.exports = {
  runRule,
};