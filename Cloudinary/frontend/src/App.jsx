import { useState, useRef } from 'react'
import './App.css'

 function App() {
   const [file, setFile] = useState(null)
   const [status, setStatus] = useState('idle')
   const [result, setResult] = useState(null)
   const [error, setError] = useState(null)
   const inputRef = useRef(null)

   const onPick = (e) => {
     setError(null)
     setResult(null)
     const f = e.target.files?.[0]
     setFile(f || null)
   }

   const onSubmit = async (e) => {
     e.preventDefault()
     setError(null)
     setResult(null)
     if (!file) {
       setError('Please choose an image file to upload.')
       return
     }
     try {
       setStatus('uploading')
       const form = new FormData()
       form.append('file', file)
       const res = await fetch('/api/upload', {
         method: 'POST',
         body: form,
       })
       const data = await res.json().catch(() => ({}))
       if (!res.ok) {
         throw new Error(data?.error || 'Upload failed')
       }
       setResult(data)
     } catch (err) {
       setError(err.message || 'Something went wrong')
     } finally {
       setStatus('idle')
       if (inputRef.current) inputRef.current.value = ''
       setFile(null)
     }
   }

   const imageUrl =
     result?.file?.secure_url ||
     result?.file?.path ||
     result?.secure_url ||
     result?.url ||
     null

   return (
     <div style={{ maxWidth: 560, margin: '2rem auto', padding: '1rem' }}>
       <h1>Upload an Image</h1>
       <form onSubmit={onSubmit} style={{ display: 'grid', gap: '0.75rem' }}>
         <input
           ref={inputRef}
           type="file"
           accept="image/*"
           onChange={onPick}
         />
         <button type="submit" disabled={status === 'uploading'}>
           {status === 'uploading' ? 'Uploading…' : 'Upload'}
         </button>
       </form>
       {error && (
         <p style={{ color: 'crimson', marginTop: '0.75rem' }}>Error: {error}</p>
       )}
       {imageUrl && (
         <div style={{ marginTop: '1rem' }}>
           <p><b>Uploaded URL</b></p>
           <a href={imageUrl} target="_blank" rel="noreferrer">{imageUrl}</a>
           <div style={{ marginTop: '0.5rem' }}>
             <img src={imageUrl} alt="Uploaded" style={{ maxWidth: '100%', borderRadius: 8 }} />
           </div>
         </div>
       )}
       {result && (
         <pre style={{ marginTop: '1rem', background: '#111', color: '#eee', padding: '0.75rem', borderRadius: 8, overflowX: 'auto' }}>
           {JSON.stringify(result, null, 2)}
         </pre>
       )}
     </div>
   )
 }

 export default App
