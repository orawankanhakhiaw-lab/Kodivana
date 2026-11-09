import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../../utils/apiBase";

function LessonDetail({ language }) {

    const [lessons, setLessons] = useState([]);


    useEffect(() => {

        if (!language) return;


        fetch(
            `${API_BASE_URL}/api/admin/dashboard/lessons/${language}`
        )
            .then((res) => {

                if (!res.ok) {
                    throw new Error("Failed to fetch lessons");
                }

                return res.json();

            })
            .then((data) => {

                console.log("Lesson Detail:", data);

                setLessons(
                    Array.isArray(data)
                        ? data
                        : []
                );

            })
            .catch((error) => {

                console.error(error);

            });


    }, [language]);


    return (

        <div>

            <h2>
                {language} Lessons
            </h2>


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

                        <th>Title</th>

                        <th>Order</th>

                    </tr>

                </thead>


                <tbody>

                    {lessons.map((lesson) => (

                        <tr key={lesson.id}>

                            <td>
                                {lesson.id}
                            </td>


                            <td>
                                {lesson.title}
                            </td>


                            <td>
                                {lesson.order_index}
                            </td>

                        </tr>

                    ))}

                </tbody>


            </table>


        </div>

    );

}

export default LessonDetail;