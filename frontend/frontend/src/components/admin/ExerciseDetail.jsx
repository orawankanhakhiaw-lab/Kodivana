import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { API_BASE_URL } from "../../utils/apiBase";
function ExerciseDetail() {

    const { id } = useParams();

    const [exercise, setExercise] = useState(null);

    const [testCases, setTestCases] = useState([]);

    const [showRuleForm, setShowRuleForm] = useState(false);

    useEffect(() => {

    // โหลด Exercise
    fetch(`${API_BASE_URL}/api/exercises/${id}`)
        .then((res) => res.json())
        .then((data) => {

            setExercise(data);

        });

    // โหลด Test Cases
    fetch(`${API_BASE_URL}/api/admin/exercises/${id}/testcases`)
        .then((res) => res.json())
        .then((data) => {

            console.log(data);

            setTestCases(data);

        });

}, [id]);

    if (!exercise) {

        return <p>Loading...</p>;

    }

    return (

        <div>

            <h2>Exercise Detail</h2>

            <p><b>ID :</b> {exercise.id}</p>

            <p><b>Question :</b></p>

            <div>{exercise.question}</div>

            <br />

            <p><b>Hint :</b></p>

            <div>{exercise.hint}</div>

            <br />

            <p><b>Expected Output :</b></p>

            <div>{exercise.expected_output}</div>

            <br />

            <p><b>Type :</b> {exercise.type}</p>

            <p><b>Time Limit :</b> {exercise.time_limit}</p>

            <hr style={{ margin: "30px 0" }} />
            <h3>Rules</h3>
            <div
    style={{
        border: "1px solid #ccc",
        padding: "15px",
        borderRadius: "8px",
        marginBottom: "20px"
    }}
>

    {testCases.length === 0 ? (

        <p style={{ color: "#888" }}>
            No Rules Yet
        </p>

    ) : (

        testCases.map((rule) => (

            <div
                key={rule.id}
                style={{
                    borderBottom: "1px solid #ddd",
                    paddingBottom: "10px",
                    marginBottom: "10px"
                }}
            >

                <b>{rule.rule_type}</b>

                <pre>
                    {JSON.stringify(rule.rule_data, null, 2)}
                </pre>

                <div
                    style={{
                        color: "red"
                    }}
                >
                    {rule.error_message}
                </div>

            </div>

        ))

    )}

</div>
    <button
    onClick={() =>
        setShowRuleForm(!showRuleForm)
    }
>
    {showRuleForm
        ? "Close Rule Form"
        : "+ Add Rule"}
</button>

{showRuleForm && (

    <div
        style={{
            marginTop: "20px",
            padding: "20px",
            border: "1px dashed #999"
        }}
    >

        <h4>Add Rule Form</h4>

        <p>
            (Form will be here)
        </p>

    </div>

)}


        </div>

        

    );

}

export default ExerciseDetail;