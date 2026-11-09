import { API_BASE_URL } from "./utils/apiBase";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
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
const API = API_BASE_URL;
function UserHomeRoute() {
    let user;

    try {
        user = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        return <Navigate to="/login" replace />;
    }

    if (!localStorage.getItem("token") || !user) {
        return <Navigate to="/login" replace />;
    }

    return user.role === "admin"
        ? <Navigate to="/admin" replace />
        : <UserHome />;
}

function AdminRoute() {
    const [status, setStatus] = useState("checking");

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            setStatus("login");
            return;
        }

        const controller = new AbortController();

        fetch(`${API}/api/admin/session`, {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal
        })
            .then((response) => {
                if (response.status === 204) setStatus("allowed");
                else if (response.status === 401) setStatus("login");
                else if (response.status === 403) setStatus("forbidden");
                else setStatus("error");
            })
            .catch((error) => {
                if (error.name !== "AbortError") setStatus("error");
            });

        return () => controller.abort();
    }, []);

    if (status === "allowed") return <Outlet />;
    if (status === "login") return <Navigate to="/login" replace />;
    if (status === "forbidden") {
        // ป้องกันการเด้งวนกับ UserHomeRoute หากสิทธิ์ในเครื่องยังเป็น admin
        let cachedRole;
        try {
            cachedRole = JSON.parse(localStorage.getItem("user") || "null")?.role;
        } catch {
            return <Navigate to="/login" replace />;
        }

        return <Navigate to={cachedRole === "admin" ? "/login" : "/user-home"} replace />;
    }

    return (
        <p role="status">
            {status === "checking"
                ? "กำลังตรวจสอบสิทธิ์…"
                : "ตรวจสอบสิทธิ์ไม่ได้ กรุณารีเฟรชเพื่อลองใหม่"}
        </p>
    );
}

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
                    `${API}/api/auth/heartbeat`,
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
        <style>{`
    @font-face {
        font-family: "THSarabunNew";
        src: url("/assets/fonts/THSarabunNew.ttf") format("truetype");
        font-display: swap;
        size-adjust: 150%;
    }

    #root,
    #root * {
        font-family: "THSarabunNew", "Prompt", sans-serif !important;
    }
`}</style>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/lessons/:id" element={<LessonList />} />
                <Route path="/lessons" element={<LessonList />}/>
                <Route path="/lesson/:id" element={<LessonDetail />}/>
                <Route path="/exercise/:id" element={<Exercise />} />
                <Route element={<AdminRoute />}>
    <Route path="/admin/lessons" element={<Lessons />} />
    <Route path="/admin/exercises" element={<Exercises />} />
    <Route path="/admin/testcases" element={<TestCases />} />
    <Route path="/admin/exercises/:id" element={<ExerciseDetail />} />
    <Route path="/admin" element={<AdminDashboard />} />
</Route>
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />
                <Route path="/user-home" element={<UserHomeRoute />} />
                <Route path="/account" element={<Account />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;