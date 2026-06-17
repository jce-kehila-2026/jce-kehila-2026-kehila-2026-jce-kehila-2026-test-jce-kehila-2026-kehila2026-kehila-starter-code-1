import React, { useState, useEffect } from 'react';
import { db } from '../firebase'; 
import { collection, addDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { BackupLogSchema } from '../schemas'; 

export default function BackupPanel() {
  const [backupType, setBackupType] = useState('full');
  const [lastBackup, setLastBackup] = useState('No backups performed yet');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchLastBackupStatus = async () => {
      try {
        const q = query(collection(db, "BackupLog"), orderBy("executed_at", "desc"), limit(1));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          const data = querySnapshot.docs[0].data();
          setLastBackup(new Date(data.executed_at).toLocaleString());
        }
      } catch (err) {
        console.error("Error loading logs:", err);
      }
    };
    fetchLastBackupStatus();
  }, []);

  const runBackupProcess = async () => {
    setLoading(true);
    try {
      const tables = ['User', 'Case', 'Assignment', 'IntakeForm', 'Feedback'];
      let exportedData = {};

      for (const table of tables) {
        const snap = await getDocs(collection(db, table));
        exportedData[table] = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      }

      const currentUserId = 1; 
      const logPayload = {
        backup_type: "manual",
        performed_by: currentUserId,
        executed_at: new Date().toISOString()
      };

      BackupLogSchema.parse(logPayload);

      await addDoc(collection(db, "BackupLog"), logPayload);

      const finalPayload = {
        app: "Magen Dvorim Adom 2026",
        mode: "manual",
        type: backupType,
        ...exportedData
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(finalPayload, null, 2));
      const downloadButton = document.createElement('a');
      downloadButton.setAttribute("href", dataStr);
      downloadButton.setAttribute("download", `MDA_Backup_${backupType}_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadButton);
      downloadButton.click();
      downloadButton.remove();

      setLastBackup(new Date().toLocaleString());
      alert("🎉 Backup generated and file downloaded successfully!");

    } catch (error) {
      console.error(error);
      alert("❌ Backup execution failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '25px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', maxWidth: '600px', margin: '20px auto', fontFamily: 'sans-serif' }}>
      <h2 style={{ color: '#e67e22', borderBottom: '2px solid #f39c12', paddingBottom: '10px' }}>🛡️ System Backup Management (Admin Only)</h2>
      
      <div style={{ margin: '20px 0', fontSize: '16px' }}>
        <p><strong>📅 Last Backup Execution:</strong> <span style={{ color: '#27ae60' }}>{lastBackup}</span></p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <label style={{ marginRight: '10px', fontWeight: 'bold' }}>Select Backup Type:</label>
        <select value={backupType} onChange={(e) => setBackupType(e.target.value)} style={{ padding: '8px', borderRadius: '5px', border: '1px solid #ccc' }}>
          <option value="full">Full Backup</option>
          <option value="incremental">Incremental Backup</option>
        </select>
      </div>

      <button 
        onClick={runBackupProcess}
        disabled={loading}
        style={{
          width: '100%',
          padding: '12px',
          backgroundColor: loading ? '#bdc3c7' : '#e67e22',
          color: '#fff',
          border: 'none',
          borderRadius: '6px',
          fontSize: '16px',
          fontWeight: 'bold',
          cursor: loading ? 'not-allowed' : 'pointer',
          transition: 'background 0.3s'
        }}
      >
        {loading ? "⚡ Compiling Data..." : "📥 Run & Download Backup File"}
      </button>
    </div>
  );
}
