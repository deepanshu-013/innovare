// components/robot-viewer.jsx
import { memo, useEffect, useRef } from 'react';

interface RobotViewerProps {
  sceneUrl: string;
  className?: string;
}

export const RobotViewer = memo(function RobotViewer({ 
  sceneUrl, 
  className = "" 
}: RobotViewerProps) {
  const canvasRef = useRef(null);
  const appRef = useRef(null);

  useEffect(() => {
    let Application: any;
    let app: any;

    async function init() {
      if (!canvasRef.current) return;

      try {
        // Dynamically import the Spline runtime ES module from CDN
        // @ts-ignore - Dynamic import from CDN
        const module = await import('https://unpkg.com/@splinetool/runtime@1.10.51/build/runtime.js');
        Application = module.Application;

        // Initialize the 3D app on the canvas
        app = new Application(canvasRef.current);

        // Load your specific Spline scene
        await app.load(sceneUrl);
        appRef.current = app;

      } catch (error) {
        console.error('Failed to load Spline scene:', error);
      }
    }

    init();

    // Cleanup on unmount
    return () => {
      if (appRef.current) {
        try {
          appRef.current.destroy();
        } catch (error) {
          console.error('Error destroying Spline app:', error);
        }
        appRef.current = null;
      }
    };
  }, [sceneUrl]);

  return (
    <canvas 
      ref={canvasRef} 
      className={`w-full h-full ${className}`}
    />
  );
});
