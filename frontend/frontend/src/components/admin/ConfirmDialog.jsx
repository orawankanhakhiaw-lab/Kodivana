function ConfirmDialog({

    open,

    title,

    children,

    confirmText = "Confirm",

    cancelText = "Cancel",

    onConfirm,

    onCancel

}) {

    if (!open) return null;

    return (

        <div
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                background: "rgba(0,0,0,0.45)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                zIndex: 9999
            }}
        >

            <div
                style={{
                    width: "500px",
                    background: "#fff",
                    borderRadius: "10px",
                    padding: "25px",
                    boxShadow: "0 10px 30px rgba(0,0,0,.2)"
                }}
            >

                <h2>{title}</h2>

                <div
                    style={{
                        marginTop: "20px",
                        marginBottom: "25px"
                    }}
                >
                    {children}
                </div>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: "10px"
                    }}
                >

                    <button onClick={onCancel}>

                        {cancelText}

                    </button>

                    <button onClick={onConfirm}>

                        {confirmText}

                    </button>

                </div>

            </div>

        </div>

    );

}

export default ConfirmDialog;