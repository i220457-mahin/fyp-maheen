import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import AuthContext from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import styles from './Login.module.css'; 

const SignUp = () => {
  const navigate = useNavigate();
  const { register, googleLogin } = useContext(AuthContext);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await register(name, email, password);
    setLoading(false);

    if (result.success) {
      alert("Registration Successful! Please login.");
      navigate('/login'); 
    } else {
      setError(result.message);
    }
  };

  return (
    <AuthLayout>
      {/* TOGGLE BAR */}
      <div className={styles.headerToggle}>
        <button type="button" onClick={() => navigate('/login')} className={styles.inactiveTab}>
          Login
        </button>
        <button type="button" className={styles.activeTab}>
          Register
        </button>
      </div>

      <h1 className={styles.title}>Create Account</h1>
      {error && <p className={styles.errorText}>{error}</p>}

      <form onSubmit={handleSignUp} className={styles.formStack}>
        <div className={styles.inputGroup}>
          <label>Full Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" required />
        </div>

        <div className={styles.inputGroup}>
          <label>Email Address</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" required />
        </div>

        <div className={styles.inputGroup}>
          <label>Create Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
        </div>

        <button type="submit" className={styles.mainBtnPill} disabled={loading}>
          {loading ? 'PROCESSING...' : 'SIGN UP'}
        </button>
      </form>

      <div className={styles.divider}><span>OR</span></div>

      <div className={styles.googleContainer}>
        <GoogleLogin 
          onSuccess={(res) => googleLogin(res.credential).then(() => navigate('/role-selection'))}
          text="signup_with" theme="outline" shape="pill" width="340px"
        />
      </div>

      <p className={styles.footerText}>
        Already have an account?{' '}
        <span onClick={() => navigate('/login')} className={styles.yellowLink}>Login</span>
      </p>
    </AuthLayout>
  );
};

export default SignUp;