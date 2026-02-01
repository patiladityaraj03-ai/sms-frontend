import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Trash2, PlusCircle, List, Edit2 } from 'lucide-react';

const API_URL = 'http://localhost:5000/subscriptions';
const INITIAL_STATE = { user_email: '', plan_name: '', start_date: '', end_date: '', monthly_cost: '', status: 'Active' };

function App() {
    const [subscriptions, setSubscriptions] = useState([]);
    const [view, setView] = useState('list');
    const [editingSubscription, setEditingSubscription] = useState(null);

    useEffect(() => {
        getSubscriptions();
    }, []);

    const getSubscriptions = async () => {
        try {
            const res = await axios.get(API_URL);
            setSubscriptions(res.data);
        } catch (err) {
            toast.error("Error fetching data from server");
        }
    };

    const calculateRemainingDays = (endDate) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        const diffTime = end - today;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    const deleteSub = async (id) => {
        if (window.confirm("Are you sure you want to delete this subscription?")) {
            try {
                await axios.delete(`${API_URL}/${id}`);
                toast.success("Deleted successfully");
                getSubscriptions();
            } catch (err) {
                toast.error("Failed to delete");
            }
        }
    };

    const editSub = (subscription) => {
        setEditingSubscription(subscription);
        setView('edit');
    };

    return (
        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', maxWidth: '1200px', margin: '0 auto', padding: '40px 20px', background: '#f8fafc', minHeight: '100vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <div>
                    <h1 style={{ margin: 0, color: '#0f172a', fontWeight: '800', fontSize: '2.2rem' }}>💳 My Subscriptions</h1>
                    <p style={{ margin: '8px 0 0 0', color: '#64748b', fontSize: '0.95rem' }}>Track all your subscriptions in one place</p>
                </div>
                {view !== 'list' && (
                    <button 
                        onClick={() => { setEditingSubscription(null); setView('list'); }} 
                        style={{ ...navButtonStyle, backgroundColor: '#e2e8f0', color: '#475569' }}
                    >
                        ← Back to List
                    </button>
                )}
                {view === 'list' && (
                    <nav style={{ display: 'flex', gap: '12px' }}>
                        <button 
                            onClick={() => setView('list')} 
                            style={{ ...navButtonStyle, backgroundColor: '#3b82f6', color: 'white' }}
                        >
                            📋 View All
                        </button>
                        <button 
                            onClick={() => { setEditingSubscription(null); setView('new'); }} 
                            style={{ ...navButtonStyle, backgroundColor: '#10b981', color: 'white' }}
                        >
                            ➕ Add New
                        </button>
                    </nav>
                )}
            </div>

            <ToastContainer position="bottom-right" />

            <div style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                {view === 'list' ? (
                    <SubscriptionList 
                        subscriptions={subscriptions} 
                        calculateRemainingDays={calculateRemainingDays} 
                        deleteSub={deleteSub} 
                        editSub={editSub} 
                    />
                ) : (
                    <SubscriptionForm 
                        getSubscriptions={getSubscriptions} 
                        setView={setView} 
                        editingSubscription={editingSubscription} 
                        setEditingSubscription={setEditingSubscription} 
                    />
                )}
            </div>
        </div>
    );
}

function SubscriptionList({ subscriptions, calculateRemainingDays, deleteSub, editSub }) {
    if (subscriptions.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                <div style={{ fontSize: '80px', marginBottom: '20px' }}>📭</div>
                <h3 style={{ color: '#0f172a', fontSize: '1.3rem', marginBottom: '10px' }}>No Subscriptions Yet</h3>
                <p style={{ color: '#64748b', marginBottom: '20px' }}>Start tracking your subscriptions today!</p>
                <button style={{ background: '#10b981', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }} onClick={() => window.location.reload()}>Get Started</button>
            </div>
        );
    }

    return (
        <div>
            <div style={{ marginBottom: '24px' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#0f172a', fontWeight: '700' }}>📊 Active Subscriptions ({subscriptions.length})</h2>
            </div>
            <div style={{ display: 'grid', gap: '20px' }}>
                {subscriptions.map((sub) => {
                    const days = calculateRemainingDays(sub.end_date);
                    const isExpired = days < 0;
                    const progress = Math.max(0, Math.min(100, ((30 + days) / 30) * 100));
                    
                    return (
                        <div key={sub.subscription_id || sub.id} style={{ 
                            background: 'white', 
                            border: '1px solid #e2e8f0', 
                            borderRadius: '10px', 
                            padding: '20px',
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr 1fr 1fr auto',
                            gap: '16px',
                            alignItems: 'center',
                            transition: 'all 0.3s',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                        }} 
                        onMouseOver={(e) => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                        onMouseOut={(e) => { e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                            
                            <div>
                                <div style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase' }}>Plan</div>
                                <div style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>{sub.plan_name}</div>
                                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>{sub.user_email}</div>
                            </div>

                            <div>
                                <div style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase' }}>Cost/Month</div>
                                <div style={{ fontSize: '18px', fontWeight: '700', color: '#059669', marginTop: '4px' }}>{Number(sub.monthly_cost).toFixed(2)}</div>
                            </div>

                            <div>
                                <div style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase' }}>Remaining</div>
                                <div style={{ fontSize: '18px', fontWeight: '700', color: isExpired ? '#dc2626' : '#3b82f6', marginTop: '4px' }}>
                                    {isExpired ? '❌ Expired' : `⏳ ${days} days`}
                                </div>
                                <div style={{ width: '100%', height: '4px', background: '#e2e8f0', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
                                    <div style={{ width: `${progress}%`, height: '100%', background: isExpired ? '#dc2626' : '#10b981', borderRadius: '2px' }}></div>
                                </div>
                            </div>

                            <div>
                                <div style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase' }}>Status</div>
                                <div style={{ marginTop: '4px' }}>
                                    <span style={{ 
                                        display: 'inline-block',
                                        padding: '4px 12px', 
                                        borderRadius: '20px', 
                                        fontSize: '12px', 
                                        fontWeight: '600',
                                        backgroundColor: isExpired ? '#fee2e2' : sub.status === 'Active' ? '#dcfce7' : '#fed7aa',
                                        color: isExpired ? '#991b1b' : sub.status === 'Active' ? '#166534' : '#92400e'
                                    }}>
                                        {isExpired ? '❌ Expired' : sub.status === 'Active' ? '✅ Active' : '⏸️ Cancelled'}
                                    </span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button onClick={() => editSub(sub)} style={{ background: '#e0f2fe', border: '1px solid #bae6fd', color: '#0369a1', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', transition: 'all 0.2s' }} onMouseOver={(e) => { e.currentTarget.style.background = '#bae6fd'; }} onMouseOut={(e) => { e.currentTarget.style.background = '#e0f2fe'; }}>✏️</button>
                                <button onClick={() => deleteSub(sub.subscription_id || sub.id)} style={{ background: '#fee2e2', border: '1px solid #fecaca', color: '#991b1b', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', transition: 'all 0.2s' }} onMouseOver={(e) => { e.currentTarget.style.background = '#fecaca'; }} onMouseOut={(e) => { e.currentTarget.style.background = '#fee2e2'; }}>🗑️</button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function SubscriptionForm({ getSubscriptions, setView, editingSubscription, setEditingSubscription }) {
    const [formData, setFormData] = useState(editingSubscription || INITIAL_STATE);
    const isEditing = !!editingSubscription;

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await axios.put(`${API_URL}/${formData.subscription_id || formData.id}`, formData);
                toast.success("Updated Successfully");
            } else {
                await axios.post(API_URL, formData);
                toast.success("Added Successfully");
            }
            getSubscriptions();
            setView('list');
        } catch (err) {
            toast.error("Process failed. Check connection.");
        }
    };

    const handleCancel = () => {
        setEditingSubscription(null);
        setView('list');
    };

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ marginBottom: '28px' }}>
                <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#0f172a', fontWeight: '800' }}>{isEditing ? 'Update Subscription' : 'New Subscription'}</h2>
                <p style={{ margin: '8px 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>{isEditing ? 'Modify your subscription details' : 'Add a new subscription to track'}</p>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '20px' }}>
                <div style={inputGroup}><label style={labelStyle}>Email Address *</label><input style={inputStyle} type="email" placeholder="user@example.com" required value={formData.user_email} onChange={(e) => setFormData({...formData, user_email: e.target.value})} /></div>
                <div style={inputGroup}><label style={labelStyle}>Plan Name *</label><input style={inputStyle} type="text" placeholder="e.g., Netflix, AWS" required value={formData.plan_name} onChange={(e) => setFormData({...formData, plan_name: e.target.value})} /></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div style={inputGroup}><label style={labelStyle}>Start Date *</label><input style={inputStyle} type="date" required value={formData.start_date} onChange={(e) => setFormData({...formData, start_date: e.target.value})} /></div>
                    <div style={inputGroup}><label style={labelStyle}>End Date *</label><input style={inputStyle} type="date" required value={formData.end_date} onChange={(e) => setFormData({...formData, end_date: e.target.value})} /></div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div style={inputGroup}><label style={labelStyle}>Monthly Cost ($) *</label><input style={inputStyle} type="number" step="0.01" placeholder="0.00" required value={formData.monthly_cost} onChange={(e) => setFormData({...formData, monthly_cost: e.target.value})} /></div>
                    <div style={inputGroup}><label style={labelStyle}>Status *</label>
                        <select style={inputStyle} value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
                            <option value="Active">Active</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '24px' }}>
                    <button type="button" onClick={handleCancel} style={{ ...submitBtnStyle, background: '#e2e8f0', color: '#475569', fontWeight: '700' }}>Cancel</button>
                    <button type="submit" style={{ ...submitBtnStyle, background: isEditing ? '#f59e0b' : '#10b981', fontWeight: '700' }}>{isEditing ? 'Save Changes' : 'Create'}</button>
                </div>
            </form>
        </div>
    );
}

const thStyle = { padding: '15px 12px', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: '700' };
const tdStyle = { padding: '18px 12px', color: '#1e293b', fontSize: '0.9rem' };
const navButtonStyle = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: '600' };
const inputGroup = { display: 'flex', flexDirection: 'column', gap: '6px' };
const labelStyle = { fontSize: '0.8rem', fontWeight: '700', color: '#475569' };
const inputStyle = { padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '1rem' };
const actionBtnStyle = { border: 'none', background: 'none', cursor: 'pointer', padding: '5px' };
const submitBtnStyle = { background: '#2563eb', color: 'white', border: 'none', padding: '16px', borderRadius: '10px', cursor: 'pointer', fontWeight: '700', marginTop: '10px' };

export default App;