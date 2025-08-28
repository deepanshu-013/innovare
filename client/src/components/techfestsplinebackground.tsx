import { memo, useEffect, useRef } from 'react';

interface TechfestSplineBackgroundProps {
  className?: string;
}

export const TechfestSplineBackground = memo(function TechfestSplineBackground({ 
  className = "" 
}: TechfestSplineBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<any>(null);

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

        // Load the TechFest 2025 Spline scene
        await app.load('https://prod.spline.design/seyhYtZH4svjZTsR/scene.splinecode');

        appRef.current = app;
      } catch (error) {
        console.error('Failed to load TechFest Spline scene:', error);
      }
    }

    init();

    // Cleanup on unmount
    return () => {
      if (appRef.current) {
        try {
          appRef.current.destroy();
        } catch (error) {
          console.error('Error destroying TechFest Spline app:', error);
        }
        appRef.current = null;
      }
    };
  }, []);

  return (
    <div className={`absolute inset-0 ${className}`}>
      <canvas 
        ref={canvasRef} 
        className="w-full h-full object-cover"
        style={{ 
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: -1,
          pointerEvents: 'none'
        }}
      />
    </div>
  );
});