import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import "./styles/RichTextContent.css";
import Home from "./pages/Home";
import LessonList from "./pages/LessonList";
import LessonDetail from "./pages/LessonDetail";
import Exercise from "./pages/Exercise";
import Lessons from "./pages/admin/Lessons";
import Exercises from "./pages/admin/Exercises";
import TestCases from "./pages/admin/TestCases";
import ExerciseDetail from "./components/admin/ExerciseDetail";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Register from "./pages/Register";
import Login from "./pages/Login";
import UserHome from "./pages/UserHome";
import Account from "./pages/Account";


function App() {

    useEffect(() => {

        const sendHeartbeat = async () => {

            try {

                const storedUser =
                    localStorage.getItem("user");

                if (!storedUser) {
                    return;
                }

                const user =
                    JSON.parse(storedUser);

                if (!user?.id) {
                    return;
                }

                await fetch(
                    "https://codelab-api-b0no.onrender.com/api/auth/heartbeat",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json",
                        },

                        body: JSON.stringify({
                            userId: user.id,
                        }),
                    }
                );

            } catch (error) {

                console.error(
                    "Heartbeat Error:",
                    error
                );

            }

        };

        // ส่ง Heartbeat ทันที
        sendHeartbeat();

        // ส่งซ้ำทุก 30 วินาที
        const interval =
            setInterval(
                sendHeartbeat,
                30000
            );

        return () => {
            clearInterval(interval);
        };

    }, []);

    return (
        <BrowserRouter>
            <Routes>

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/lessons/:id"
                    element={<LessonList />}
                />

                <Route
    path="/lessons"
    element={<LessonList />}
/>

<Route
    path="/lessons/:id"
    element={<LessonList />}
/>

                <Route
                    path="/lesson/:id"
                    element={<LessonDetail />}
                />

                <Route
                    path="/exercise/:id"
                    element={<Exercise />}
                />

                <Route
                    path="/admin/lessons"
                    element={<Lessons />}
                />

                <Route
                    path="/admin/exercises"
                    element={<Exercises />}
                />

                <Route
                    path="/admin/testcases"
                    element={<TestCases />}
                />

                <Route
                    path="/admin/exercises/:id"
                    element={<ExerciseDetail />}
                />

                <Route
                    path="/admin"
                    element={<AdminDashboard />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/user-home"
                    element={<UserHome />}
                />

                <Route
                    path="/account"
                    element={<Account />}
                />
                

            </Routes>
        </BrowserRouter>
    );
}

export default App;