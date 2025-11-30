import React, { useRef, useEffect } from 'react';

interface CertificateCanvasProps {
  name: string;
  course: string;
}

export const CertificateCanvas: React.FC<CertificateCanvasProps> = ({ name, course }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 600, 400);

    // Border
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#4f46e5';
    ctx.strokeRect(10, 10, 580, 380);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#e2e8f0';
    ctx.strokeRect(18, 18, 564, 364);

    // Title
    ctx.font = 'bold 30px Serif';
    ctx.fillStyle = '#1e293b';
    ctx.textAlign = 'center';
    ctx.fillText('CERTIFICATE OF COMPLETION', 300, 80);

    // Subtext
    ctx.font = '20px Sans-Serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText('This is to certify that', 300, 140);

    // Name
    ctx.font = 'italic bold 40px Serif';
    ctx.fillStyle = '#4f46e5';
    ctx.fillText(name || 'Student Name', 300, 200);

    // Course
    ctx.font = '20px Sans-Serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText('Has successfully completed the course:', 300, 260);

    ctx.font = 'bold 25px Sans-Serif';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(course || 'Course Name', 300, 310);

    // Footer Hash
    ctx.font = '12px Monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`SECURE HASH: ${Date.now().toString().slice(-12)}-GEN-AI`, 300, 370);
    
    // Watermark
    ctx.save();
    ctx.translate(300, 200);
    ctx.rotate(-Math.PI / 6);
    ctx.font = 'bold 60px Sans-Serif';
    ctx.fillStyle = 'rgba(79, 70, 229, 0.05)';
    ctx.fillText('VERIFIED', 0, 0);
    ctx.restore();

  }, [name, course]);

  return (
    <canvas 
      ref={canvasRef} 
      width={600} 
      height={400} 
      className="w-full h-auto bg-white shadow-lg rounded-sm border border-gray-200" 
    />
  );
};
