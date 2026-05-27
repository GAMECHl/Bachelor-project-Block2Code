import React, { useState } from 'react';
import { registerPlayer, loginPlayer } from '../data/storage';

export default function PlayerModal({ onSave }) {
  const [tab, setTab]           = useState('login');      // 'login' | 'register'
  const [name, setName]         = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const reset = (nextTab) => {
    setTab(nextTab);
    setName('');
    setPassword('');
    setConfirm('');
    setError('');
  };

  const validate = () => {
    const n = name.trim();
    if (!n)              return "Введи ім'я гравця";
    if (n.length < 2)    return "Ім'я — мінімум 2 символи";
    if (n.length > 20)   return "Ім'я — максимум 20 символів";
    if (!password)       return 'Введи пароль';
    if (password.length < 2)  return 'Пароль — мінімум 2 символи';
    if (password.length > 20) return 'Пароль — максимум 20 символів';
    if (tab === 'register' && password !== confirm)
      return 'Паролі не збігаються';
    return null;
  };

  const handle = async () => {
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    setError('');

    const n = name.trim();
    const result = tab === 'register'
      ? await registerPlayer(n, password)
      : await loginPlayer(n, password);

    setLoading(false);

    if (result.ok) {
      onSave(result.player);
      return;
    }

    if (result.error === 'name_taken') setError("Це ім'я вже зайнято — обери інше або увійди");
    else if (result.error === 'invalid') setError("Невірне ім'я або пароль");
    else setError('Помилка мережі — спробуй ще раз');
  };

  const inputStyle = (hasError) => ({
    width: '100%',
    padding: '12px 16px',
    borderRadius: 10,
    background: 'var(--surface)',
    border: `1px solid ${hasError ? 'rgba(248,113,113,0.6)' : 'var(--border)'}`,
    color: 'var(--text)',
    fontSize: 15,
    fontFamily: 'var(--font-body)',
    outline: 'none',
    marginBottom: 10,
    transition: 'border-color 0.2s',
    boxSizing: 'border-box',
  });

  const tabBtn = (id) => ({
    flex: 1,
    padding: '9px 0',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 700,
    fontFamily: 'var(--font-display)',
    cursor: 'pointer',
    transition: 'all 0.2s',
    background: tab === id
      ? 'linear-gradient(135deg, #4f9eff, #7b5cff)'
      : 'transparent',
    color: tab === id ? '#fff' : 'var(--text2)',
    border: 'none',
  });

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 3000,
      background: 'rgba(10,14,26,0.92)',
      backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20,
    }}>
      <div style={{
        background: 'var(--bg3)',
        border: '1px solid var(--border)',
        borderRadius: 20,
        padding: '36px 32px',
        width: '100%', maxWidth: 400,
        textAlign: 'center',
        boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
        animation: 'bounce-in 0.4s ease',
      }}>
        <div style={{ fontSize: 48, marginBottom: 12, animation: 'float 2s ease infinite' }}>
          👾
        </div>

        <h2 style={{
          fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, marginBottom: 6,
        }}>
          Ласкаво просимо!
        </h2>
        <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 22, lineHeight: 1.5 }}>
          Увійди або створи акаунт — результати збережуться на будь-якому пристрої
        </p>
        <div style={{
          display: 'flex', gap: 4,
          background: 'var(--surface)',
          borderRadius: 10, padding: 4,
          marginBottom: 24,
        }}>
          <button style={tabBtn('login')}   onClick={() => reset('login')}>Увійти</button>
          <button style={tabBtn('register')} onClick={() => reset('register')}>Реєстрація</button>
        </div>
        <input
          autoFocus
          value={name}
          onChange={e => { setName(e.target.value); setError(''); }}
          onKeyDown={e => e.key === 'Enter' && handle()}
          placeholder="Ім'я гравця"
          maxLength={20}
          style={inputStyle(!!error && !name.trim())}
        />

        <input
          type="password"
          value={password}
          onChange={e => { setPassword(e.target.value); setError(''); }}
          onKeyDown={e => e.key === 'Enter' && handle()}
          placeholder="Пароль"
          maxLength={20}
          style={inputStyle(!!error && !password)}
        />

        {tab === 'register' && (
          <input
            type="password"
            value={confirm}
            onChange={e => { setConfirm(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handle()}
            placeholder="Підтвердження пароля"
            maxLength={20}
            style={inputStyle(!!error && password !== confirm)}
          />
        )}

        {error
          ? <div style={{ color: '#fca5a5', fontSize: 12, marginBottom: 14, textAlign: 'left' }}>{error}</div>
          : <div style={{ height: 14, marginBottom: 14 }} />
        }

        <button
          onClick={handle}
          disabled={loading}
          style={{
            width: '100%', padding: '13px',
            borderRadius: 10,
            background: loading
              ? 'rgba(79,158,255,0.4)'
              : 'linear-gradient(135deg, #4f9eff, #7b5cff)',
            color: '#fff',
            fontFamily: 'var(--font-display)',
            fontSize: 16, fontWeight: 700,
            boxShadow: loading ? 'none' : '0 4px 20px rgba(79,158,255,0.3)',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = ''; }}
        >
          {loading ? '...' : tab === 'login' ? 'Увійти →' : 'Створити акаунт →'}
        </button>
      </div>
    </div>
  );
}
