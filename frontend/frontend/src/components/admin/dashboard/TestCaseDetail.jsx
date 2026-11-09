import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../../utils/apiBase";

function TestCaseDetail({ language }) {

    const [testCases, setTestCases] = useState([]);

    useEffect(() => {

        fetch(
            `${API_BASE_URL}/api/admin/dashboard/testcases/${language}`
        )
            .then(res => res.json())
            .then(data => {
                setTestCases(data);
            })
            .catch(error => {
                console.error(error);
            });

    }, [language]);

    return (
        <div>

            <h2>{language} Test Cases</h2>

            <table
                border="1"
                cellPadding="10"
                style={{
                    width: "100%",
                    borderCollapse: "collapse"
                }}
            >
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Lesson</th>
                        <th>Question</th>
                        <th>Rule Type</th>
                        <th>Error Message</th>
                    </tr>
                </thead>

                <tbody>

                    {testCases.map((testCase) => (

                        <tr key={testCase.id}>

                            <td>{testCase.id}</td>

                            <td>{testCase.lesson}</td>

                            <td>{testCase.question}</td>

                            <td>{testCase.rule_type}</td>

                            <td>{testCase.error_message}</td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>
    );

}

export default TestCaseDetail;