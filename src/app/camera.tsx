import { useLocalSearchParams, useRouter } from "expo-router";
import { Camera } from "../components/camera/Camera";

export default function CameraScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    mode?: "selfie" | "photos" | "document" | "scanner";
    type?: string;
    title?: string;
  }>();

  const mode =
    params.mode === "scanner" || params.type === "scanner"
      ? "scanner"
      : params.mode === "selfie"
        ? "selfie"
        : params.mode === "document"
          ? "document"
          : "photos";

  return (
    <Camera
      visible={true}
      mode={mode}
      title={
        params.title ||
        (mode === "scanner" ? "FlexiPass Scanner" : undefined)
      }
      onClose={() => router.back()}
    />
  );
}
