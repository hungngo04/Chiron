// "use client";
// import React, { useEffect } from 'react';
// import Spline from '@splinetool/react-spline';
// import { useLoading } from './contexts/LoadingContext';

// export const SplineScene = () => {
//   const { showLoading, hideLoading } = useLoading();

//   useEffect(() => {
//     showLoading();
//     return () => hideLoading();
//   }, [showLoading, hideLoading]);

//   const handleSplineLoad = () => {
//     hideLoading();
//   };

//   return (
//     <div className="fixed inset-0 w-full h-full">
//       <Spline
//         scene="https://prod.spline.design/ZP0R9kkhFs5q9zqX/scene.splinecode"
//         className="w-full h-full"
//         onLoad={handleSplineLoad}
//       />
//       <div className="absolute inset-0 bg-gradient-to-t from-black via-purple-900/40 to-transparent pointer-events-none" />
//     </div>
//   );
// };

// export default SplineScene;
