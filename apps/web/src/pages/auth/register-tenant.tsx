import React from 'react';
import { NextPage } from 'next';
// @ts-ignore
import Head from 'next/head';
import { RegisterForm } from '../../components/auth/RegisterForm';

const RegisterTenantPage: NextPage = () => {
  return (
    <>
      {/* @ts-ignore */}
      <Head>
        <title>Create Organization | Renexus</title>
        <meta name="description" content="Set up your organization on Renexus" />
      </Head>
      
      <div className="flex items-center justify-center min-h-screen px-4 py-12 bg-gray-50 sm:px-6 lg:px-8">
        {/* @ts-ignore */}
        <RegisterForm isTenantRegistration={true} />
      </div>
    </>
  );
};

export default RegisterTenantPage; 