import { Face } from 'react-native-vision-camera-face-detector';

export type LivenessGestureStep =
  | 'CENTER_FACE'
  | 'BLINK_EYES'
  | 'SMILE'
  | 'COMPLETED';

export type FaceCountStatus = 'NO_FACE' | 'SINGLE_FACE' | 'MULTIPLE_FACES';

export interface LivenessGestureProgress {
  currentStep: LivenessGestureStep;
  stepIndex: number;
  totalSteps: number;
  stepPrompt: string;
  stepIcon: string;
  faceCount: number;
  faceCountStatus: FaceCountStatus;
  isBlinkDone: boolean;
  isSmileDone: boolean;
  isCompleted: boolean;
  leftEyeProb: number;
  rightEyeProb: number;
  smileProb: number;
  pitchAngle: number;
  yawAngle: number;
  faceCenteringScore: number;
  isFaceCentered: boolean;
  statusColor: 'green' | 'amber' | 'red';
}

export class LivenessGestureService {
  private currentStep: LivenessGestureStep = 'CENTER_FACE';
  private blinkClosedDetected = false;
  private isBlinkDone = false;
  private isSmileDone = false;
  private onProgressCallback?: (progress: LivenessGestureProgress) => void;
  private onStepCompletedCallback?: (step: LivenessGestureStep) => void;
  private onAllCompletedCallback?: () => void;
  private isFinished = false;
  private centeredFramesCount = 0;

  constructor(
    onProgress?: (progress: LivenessGestureProgress) => void,
    onStepCompleted?: (step: LivenessGestureStep) => void,
    onAllCompleted?: () => void
  ) {
    this.onProgressCallback = onProgress;
    this.onStepCompletedCallback = onStepCompleted;
    this.onAllCompletedCallback = onAllCompleted;
  }

  public reset() {
    this.currentStep = 'CENTER_FACE';
    this.blinkClosedDetected = false;
    this.isBlinkDone = false;
    this.isSmileDone = false;
    this.isFinished = false;
    this.centeredFramesCount = 0;
    this.notify(0, 'NO_FACE');
  }

  public processFaces(faces: Face[]) {
    if (this.isFinished) return;

    const faceCount = faces.length;

    // 1. Strict Face Count Verification: Exactly 1 face allowed
    if (faceCount === 0) {
      this.notify(0, 'NO_FACE', 0, 0, 0, 0, 0, 0, false);
      return;
    }

    if (faceCount > 1) {
      this.notify(faceCount, 'MULTIPLE_FACES', 0, 0, 0, 0, 0, 0, false);
      return;
    }

    // Exactly 1 face is present
    const face = faces[0];
    const leftEye = face.leftEyeOpenProbability ?? 1;
    const rightEye = face.rightEyeOpenProbability ?? 1;
    const smile = face.smilingProbability ?? 0;
    const pitch = face.pitchAngle ?? 0;
    const yaw = face.yawAngle ?? 0;

    // Center estimation: pitch and yaw should be relatively upright
    const isCentered = Math.abs(yaw) < 18 && Math.abs(pitch) < 18;
    const centeringScore = isCentered
      ? 96
      : Math.max(40, 100 - (Math.abs(yaw) + Math.abs(pitch)) * 2.5);

    // Step 1: Center Face in Oval for ~3 consecutive frames
    if (this.currentStep === 'CENTER_FACE') {
      if (isCentered) {
        this.centeredFramesCount += 1;
        if (this.centeredFramesCount >= 3) {
          this.currentStep = 'BLINK_EYES';
          this.onStepCompletedCallback?.('CENTER_FACE');
        }
      } else {
        this.centeredFramesCount = 0;
      }
    }
    // Step 2: Blink Eyes Challenge
    else if (this.currentStep === 'BLINK_EYES') {
      // Phase A: Eyes closed (< 0.28)
      if (leftEye < 0.28 && rightEye < 0.28) {
        this.blinkClosedDetected = true;
      }
      // Phase B: Eyes re-opened (> 0.60) after being closed
      if (this.blinkClosedDetected && leftEye > 0.60 && rightEye > 0.60) {
        this.isBlinkDone = true;
        this.currentStep = 'SMILE';
        this.onStepCompletedCallback?.('BLINK_EYES');
      }
    }
    // Step 3: Smile Challenge
    else if (this.currentStep === 'SMILE') {
      if (smile > 0.60) {
        this.isSmileDone = true;
        this.currentStep = 'COMPLETED';
        this.isFinished = true;
        this.onStepCompletedCallback?.('SMILE');
        this.onAllCompletedCallback?.();
      }
    }

    this.notify(
      1,
      'SINGLE_FACE',
      leftEye,
      rightEye,
      smile,
      pitch,
      yaw,
      centeringScore,
      isCentered
    );
  }

  private notify(
    faceCount: number,
    faceCountStatus: FaceCountStatus,
    leftEye = 1,
    rightEye = 1,
    smile = 0,
    pitch = 0,
    yaw = 0,
    centeringScore = 90,
    isCentered = true
  ) {
    let stepPrompt = 'Align your face in the oval frame';
    let stepIcon = 'ScanFace';
    let stepIndex = 1;
    let statusColor: 'green' | 'amber' | 'red' = 'amber';

    if (faceCountStatus === 'NO_FACE') {
      stepPrompt = 'No face detected — place your face in the frame';
      stepIcon = 'ScanFace';
      statusColor = 'amber';
    } else if (faceCountStatus === 'MULTIPLE_FACES') {
      stepPrompt = `⚠️ Multiple faces detected (${faceCount}). Ensure only 1 person is in frame`;
      stepIcon = 'Users';
      statusColor = 'red';
    } else {
      // 1 Face is present
      switch (this.currentStep) {
        case 'CENTER_FACE':
          stepPrompt = isCentered
            ? 'Face centered! Hold still...'
            : 'Look straight at the camera';
          stepIcon = 'ScanFace';
          stepIndex = 1;
          statusColor = isCentered ? 'green' : 'amber';
          break;
        case 'BLINK_EYES':
          stepPrompt = 'Please blink both eyes slowly';
          stepIcon = 'Eye';
          stepIndex = 2;
          statusColor = this.blinkClosedDetected ? 'green' : 'amber';
          break;
        case 'SMILE':
          stepPrompt = 'Now give a gentle smile';
          stepIcon = 'Smile';
          stepIndex = 3;
          statusColor = smile > 0.4 ? 'green' : 'amber';
          break;
        case 'COMPLETED':
          stepPrompt = 'Liveness verified! Capturing photo...';
          stepIcon = 'CheckCircle2';
          stepIndex = 3;
          statusColor = 'green';
          break;
      }
    }

    this.onProgressCallback?.({
      currentStep: this.currentStep,
      stepIndex,
      totalSteps: 3,
      stepPrompt,
      stepIcon,
      faceCount,
      faceCountStatus,
      isBlinkDone: this.isBlinkDone,
      isSmileDone: this.isSmileDone,
      isCompleted: this.isFinished,
      leftEyeProb: Math.round(leftEye * 100),
      rightEyeProb: Math.round(rightEye * 100),
      smileProb: Math.round(smile * 100),
      pitchAngle: Math.round(pitch),
      yawAngle: Math.round(yaw),
      faceCenteringScore: centeringScore,
      isFaceCentered: isCentered,
      statusColor,
    });
  }
}

