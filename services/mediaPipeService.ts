import { Pose, POSE_LANDMARKS, POSE_LANDMARKS_LEFT, Results } from '@mediapipe/pose';

export interface AnalysisResult {
  count: number;
  rpm: number;
  valid: boolean;
  speedCategory: string;
  staminaLevel: string;
  strengthLevel: string;
  logic: string;
  subMetrics: {
    speed: number;
    stamina: number;
    strength: number;
  };
}

const calculateAngle = (a: any, b: any, c: any) => {
  if (!a || !b || !c) return 0;
  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs(radians * 180.0 / Math.PI);
  if (angle > 180.0) angle = 360 - angle;
  return angle;
};

export const analyzeVideoWithMediaPipe = async (file: File, taskName: string): Promise<AnalysisResult | null> => {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    const url = URL.createObjectURL(file);
    video.src = url;
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous";

    const pose = new Pose({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
      }
    });

    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      enableSegmentation: false,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });

    let repCount = 0;
    let stage = "UP";
    let landmarksDetected = false;
    let validFrameCount = 0;
    let totalFramesProcessed = 0;

    const isPushup = taskName.toLowerCase().includes('push');
    const isSquat = taskName.toLowerCase().includes('squat');
    const isPlank = taskName.toLowerCase().includes('plank') || taskName.toLowerCase().includes('hold') || taskName.toLowerCase().includes('sit');

    pose.onResults((results: Results) => {
      if (!results.poseLandmarks) return;
      landmarksDetected = true;
      totalFramesProcessed++;

      const landmarks = results.poseLandmarks;
      
      // Landmarks
      const leftShoulder = landmarks[POSE_LANDMARKS.LEFT_SHOULDER];
      const leftElbow = landmarks[POSE_LANDMARKS.LEFT_ELBOW];
      const leftWrist = landmarks[POSE_LANDMARKS.LEFT_WRIST];
      const leftHip = landmarks[POSE_LANDMARKS.LEFT_HIP];
      const leftKnee = landmarks[POSE_LANDMARKS_LEFT.LEFT_KNEE];
      const leftAnkle = landmarks[POSE_LANDMARKS_LEFT.LEFT_ANKLE];
      if (isPushup) {
        const angle = calculateAngle(leftShoulder, leftElbow, leftWrist);
        if (angle > 160) stage = "UP";
        if (angle < 90 && stage === "UP") {
          stage = "DOWN";
          repCount++;
        }
      } else if (isSquat) {
        const angle = calculateAngle(leftHip, leftKnee, leftAnkle);
        if (angle > 160) stage = "UP";
        if (angle < 90 && stage === "UP") {
          stage = "DOWN";
          repCount++;
        }
      } else if (isPlank) {
        // Plank: Check body straightness (Shoulder-Hip-Ankle angle ~180)
        const angle = calculateAngle(leftShoulder, leftHip, leftAnkle);
        if (angle > 150) {
          validFrameCount++;
        }
      } else {
        // Generic motion detection
        if (leftWrist.y < leftShoulder.y && stage === "DOWN") {
             stage = "UP";
             repCount++;
        } else if (leftWrist.y > leftShoulder.y) {
             stage = "DOWN";
        }
      }
    });

    video.onloadeddata = () => {
      const processFrame = async () => {
        if (video.paused || video.ended) return;
        await pose.send({ image: video });
        video.requestVideoFrameCallback(processFrame);
      };

      video.play().then(() => {
        processFrame();
      }).catch(e => {
        console.error("Video play error", e);
        resolve(null);
      });
    };

    video.onended = () => {
      const duration = video.duration || 1;
      let finalCount = repCount;
      
      if (isPlank) {
        // Calculate duration in seconds based on valid frames ratio
        finalCount = totalFramesProcessed > 0 ? (validFrameCount / totalFramesProcessed) * duration : 0;
        finalCount = parseFloat(finalCount.toFixed(1));
      }

      const rpm = (finalCount / (duration / 60)) || 0;
      
      resolve({
        count: finalCount,
        rpm: rpm,
        valid: landmarksDetected,
        speedCategory: rpm > 20 ? "FAST" : rpm > 10 ? "MODERATE" : "SLOW",
        staminaLevel: duration > 45 ? "HIGH" : duration > 20 ? "MEDIUM" : "LOW",
        strengthLevel: finalCount > 20 ? "ADVANCED" : finalCount > 10 ? "INTERMEDIATE" : "BEGINNER",
        logic: isPlank ? `CV Analysis: Held valid form for ${finalCount}s.` : `CV Analysis: Detected ${repCount} reps via ${isPushup ? 'Elbow' : isSquat ? 'Knee' : 'Motion'} angle tracking.`,
        subMetrics: { speed: Math.min(100, rpm * 2), stamina: Math.min(100, duration * 2), strength: Math.min(100, finalCount * 4) }
      });
      URL.revokeObjectURL(url);
      pose.close();
    };
    video.onerror = () => resolve(null);
  });
};