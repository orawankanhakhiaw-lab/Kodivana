import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../../utils/apiBase";

function ExerciseDetail({ language }) {

    const [exercises, setExercises] = useState([]);

    useEffect(() => {

        fetch(
            `${API_BASE_URL}/api/admin/dashboard/exercises/${language}`
        )
            .then(res => res.json())
            .then(data => {
                setExercises(data);
            })
            .catch(error => {
                console.error(error);
            });

    }, [language]);

    return (
        <div className="admin-exercise-detail">

            <h2>{language} Exercises</h2>

            <div className="admin-detail-table-wrapper">

                <table className="admin-detail-table">

                    <thead>

                        <tr>
                            <th>ID</th>
                            <th>Lesson</th>
                            <th>Type</th>
                            <th>Question</th>
                        </tr>

                    </thead>

                    <tbody>

                        {exercises.map((exercise) => (

                            <tr key={exercise.id}>

                                <td>{exercise.id}</td>

                                <td>{exercise.lesson}</td>

                                <td>{exercise.type}</td>

                                <td>{exercise.question}</td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

        </div>
    );
}

export default ExerciseDetail;