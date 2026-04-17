import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import AuthContext from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import styles from './Login.module.css';

const Login = () => {
  const navigate = useNavigate();
  const { login, googleLogin } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    const result = await login(email, password);
    if (result.success) {
      navigate('/role-selection');
    } else {
      setError(result.message);
    }
  };

  return (
    <AuthLayout>
      {/* TOGGLE HEADER */}
      <div className={styles.headerToggle}>
        <button className={styles.activeTab}>Login</button>
        <button 
          type="button"
          onClick={() => navigate('/signup')} 
          className={styles.inactiveTab}
        >
          Register
        </button>
      </div>

      <h2 className={styles.title}>Welcome Back!</h2>
      {error && <p className={styles.errorText}>{error}</p>}

      <form onSubmit={handleLogin} className={styles.formStack}>
        <div className={styles.inputGroup}>
          <label>Email Address</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            placeholder="Enter your email" 
            required 
          />
        </div>
        <div className={styles.inputGroup}>
          <label>Password</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            placeholder="••••••••" 
            required 
          />
        </div>
        
        <button type="submit" className={styles.mainBtnPill}>Login</button>
      </form>

      <div className={styles.divider}><span>or login with</span></div>

      <div className={styles.googleWrapper}>
        <GoogleLogin 
          onSuccess={(res) => googleLogin(res.credential).then(() => navigate('/role-selection'))}
          theme="filled_black" 
          shape="pill" 
          width="100%"
        />
      </div>
    </AuthLayout>
  );
};

export default Login;