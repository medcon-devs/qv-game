// src/pages/login.tsx
import { useMemo, useState, useCallback, useEffect } from "react";
import OrientationGate from "@/components/OrientationGate";
import BackgroundImage from "@/components/BackgroundImage";
import { Box, TextField, Typography } from "@mui/material";
import { appColor } from "@/Constant/colors";
import ImageButton from "@/components/ImageButton";
import { useRouter } from "next/router"; // <-- pages router

const STORAGE = {
  user: "qv_user",
  result: "qv_game_result",
};

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export default function Login() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState({ name: false, email: false });

  // Clear only once when the login page is entered/refreshed
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(STORAGE.user);
      localStorage.removeItem(STORAGE.result);
    } catch (e) {
      console.warn("Failed clearing localStorage", e);
    }
  }, []); // <-- important

  const nameError =
    touched.name && name.trim().length < 2 ? "Please enter your name" : "";
  const emailError =
    touched.email && !emailRe.test(email.trim()) ? "Enter a valid email" : "";

  const canSubmit = useMemo(
    () => name.trim().length >= 2 && emailRe.test(email.trim()),
    [name, email]
  );

  const handleSubmit = useCallback(() => {
    if (!canSubmit) return;
    const payload = {
      name: name.trim(),
      email: email.trim(),
      savedAt: Date.now(),
    };
    try {
      localStorage.setItem(STORAGE.user, JSON.stringify(payload));
    } catch (e) {
      console.warn("Failed to save user locally:", e);
    }
    router.push("/game");
  }, [canSubmit, name, email, router]);

  return (
    <OrientationGate>
      <BackgroundImage image="main_bk">
        <Box
          sx={{
            position: "relative",
            width: 1,
            // maxWidth:"200vh",
            height: "100vh",
            display: "grid",
            placeItems: "center",
            p: 2,
          }}
        >
          <Box
            sx={{
              // width: "min(80vw, 720px)",
              width:"80%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Typography
              sx={{
                color: appColor.mainColor,
                textAlign: "center",
                lineHeight: 1.05,
                m: 0,
                fontSize: {md:"5vw",xs:"19px"}
              }}
            >
              <strong>Eczema Skin</strong>
              <br />
              <strong>Challenge</strong>
            </Typography>

            <Box
              component="form"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                setTouched({ name: true, email: true });
                handleSubmit();
              }}
              sx={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                // bgcolor:"red",
                bgcolor: "rgba(255,255,255,0.7)",
                mt: 1,
                p: "10px 10px",
                borderRadius: 3,
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setTouched({ name: true, email: true });
                  handleSubmit();
                }
              }}
            >
              <TextField
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                error={!!nameError}
                helperText={nameError || " "}
                fullWidth
                variant="outlined"
                InputProps={{
                  sx: {
                    m:0,
                    borderRadius: 9999,
                    background: "rgba(255,255,255,0.65)",
                    backdropFilter: "blur(4px)",
                    height: {md:"7vh",xs:"7dvh"},
                    maxHeight: "56px", // <- fixed casing
                    px: 2.5,
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: "rgba(0,0,0,0.12)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: "rgba(0,0,0,0.25)",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: appColor.mainColor,
                      borderWidth: "2px",
                    },
                  },
                }}
                inputProps={{ style: { textAlign: "center", fontWeight: 500 } }}
              />

              <TextField
                placeholder="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                error={!!emailError}
                helperText={emailError || " "}
                fullWidth
                variant="outlined"
                InputProps={{
                  sx: {
                    m:0,
                    borderRadius: 9999,
                    background: "rgba(255,255,255,0.65)",
                    backdropFilter: "blur(4px)",
                    height: {md:"7vh",xs:"7dvh"},
                    maxHeight: "56px", // <- fixed casing
                    px: 2.5,
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: "rgba(0,0,0,0.12)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: "rgba(0,0,0,0.25)",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: appColor.mainColor,
                      borderWidth: "2px",
                    },
                  },
                }}
                inputProps={{ style: { textAlign: "center", fontWeight: 500 } }}
              />
            </Box>

            <Box
              sx={{
                mt: 1,
                opacity: canSubmit ? 1 : 0.4,
                pointerEvents: canSubmit ? "auto" : "none",
                display: "flex",
                justifyContent: "center",
                width: "100%",
              }}
            >
              <ImageButton
                imageKey="play_btn"
                width="22%"
                height="6vh"
                onClick={() => {
                  setTouched({ name: true, email: true });
                  handleSubmit();
                }}
              />
            </Box>
          </Box>
        </Box>
      </BackgroundImage>
    </OrientationGate>
  );
}
