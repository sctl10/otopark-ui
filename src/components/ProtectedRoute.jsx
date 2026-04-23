import React from 'react';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  // Adamın cebinde bileti (token) var mı diye bakıyoruz
  const token = localStorage.getItem('token');

  if (!token) {
    // Bileti yoksa hiç acıma, anında Login sayfasına şutla!
    return <Navigate to="/login" replace />;
  }

  // Bileti varsa içeri girmesine izin ver
  return children;
}