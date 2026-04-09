import React, { useEffect, useState } from "react";
import { GoogleLogin, GoogleOAuthProvider, type CredentialResponse } from "@react-oauth/google";
import { GOOGLE_CLIENT_ID } from "../../../services/apiEnv";

interface CustomGoogleButtonProps {
  onSuccess: (credential: string) => void;
  isLoading?: boolean;
  text?: "signin_with" | "signup_with" | "continue_with" | "signin";
}

const CustomGoogleButton: React.FC<CustomGoogleButtonProps> = ({
  onSuccess,
  isLoading = false,
  text = "signin_with",
}) => {
  const [width, setWidth] = useState<string>("");

  useEffect(() => {
    const handleResize = () => {
      setWidth(window.innerWidth < 768 ? "200px" : "450px");
    };
    window.addEventListener("resize", handleResize);
    handleResize(); // set initial width
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <div className="w-full justify-center flex google-login">
        <GoogleLogin
            onSuccess={(credentialResponse: CredentialResponse) => {
            if (credentialResponse.credential) {
                onSuccess(credentialResponse.credential);
            }
            }}
            onError={() => {
            console.error("Google Login Failed");
            }}
            width={width}
            text={text}
            shape="circle"
            theme="outline"
            size="large"
            logo_alignment="center"
            useOneTap={true}
        />
        </div>
    </GoogleOAuthProvider>
  );
};

export default CustomGoogleButton;
