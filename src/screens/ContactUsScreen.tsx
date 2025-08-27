// src/screens/ContactUsScreen.tsx
import React from 'react';

const ContactUsScreen: React.FC = () => {
  return (
    <div className="p-6 text-white text-center pb-24">
      <h2 className="text-3xl font-bold mb-4">Contact Us</h2>
      <p className="text-gray-400 mb-6">
        Have questions? We'd love to hear from you.
      </p>
      <div className="bg-gray-800 p-6 rounded-lg max-w-md mx-auto">
        <p className="text-lg">
          Please reach out to our support team at:
        </p>
        <a 
          href="mailto:support@pdfstore.com" 
          className="text-indigo-400 text-xl font-semibold mt-2 inline-block hover:underline"
        >
          contact@profnishaacademy.in
        </a>
      </div>
    </div>
  );
};

export default ContactUsScreen;