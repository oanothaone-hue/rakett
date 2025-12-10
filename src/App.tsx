import { useState, useEffect } from 'react';
import type { Schema } from '../amplify/data/resource';
import { generateClient } from 'aws-amplify/data';
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';

const client = generateClient<Schema>();

function App() {
  const [notes, setNotes] = useState<Array<Schema["Note"]["type"]>>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  // Fetch notes on component mount
  useEffect(() => {
    fetchNotes();
  }, []);

  // Function to fetch all notes
  async function fetchNotes() {
    try {
      const { data: items, errors } = await client.models.Note.list();
      if (errors) {
        console.error('Error fetching notes:', errors);
        return;
      }
      setNotes(items);
    } catch (error) {
      console.error('Error:', error);
    }
  }

  // Function to create a new note
  async function createNote() {
    if (!title.trim()) {
      alert('Please enter a title');
      return;
    }

    try {
      const { data: newNote, errors } = await client.models.Note.create({
        title,
        content,
        createdAt: new Date().toISOString(),
      });

      if (errors) {
        console.error('Error creating note:', errors);
        return;
      }

      console.log('Note created:', newNote);
      
      // Clear form and refresh list
      setTitle('');
      setContent('');
      fetchNotes();
    } catch (error) {
      console.error('Error:', error);
    }
  }

  // Function to delete a note
  async function deleteNote(id: string) {
    try {
      await client.models.Note.delete({ id });
      fetchNotes();
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  }

  return (
    <Authenticator>
      {({ signOut, user }) => (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h1>Notes App with AWS Amplify</h1>
            <div>
              <span style={{ marginRight: '10px' }}>👤 {user?.signInDetails?.loginId}</span>
              <button onClick={signOut} style={{ padding: '8px 16px' }}>Sign Out</button>
            </div>
          </div>
          
          <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
            <h2>Create a New Note</h2>
            <div style={{ marginBottom: '10px' }}>
              <input
                type="text"
                placeholder="Note title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ width: '100%', padding: '8px', fontSize: '16px' }}
              />
            </div>
            <div style={{ marginBottom: '10px' }}>
              <textarea
                placeholder="Note content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                style={{ width: '100%', padding: '8px', fontSize: '16px', minHeight: '100px' }}
              />
            </div>
            <button 
              onClick={createNote}
              style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer' }}
            >
              Save Note
            </button>
          </div>

          <div>
            <h2>Your Notes ({notes.length})</h2>
            {notes.length === 0 ? (
              <p>No notes yet. Create one above!</p>
            ) : (
              notes.map((note) => (
                <div 
                  key={note.id} 
                  style={{ 
                    marginBottom: '15px', 
                    padding: '15px', 
                    border: '1px solid #ddd', 
                    borderRadius: '8px',
                    backgroundColor: '#f9f9f9'
                  }}
                >
                  <h3 style={{ margin: '0 0 10px 0' }}>{note.title}</h3>
                  <p style={{ margin: '0 0 10px 0' }}>{note.content}</p>
                  <small style={{ color: '#666' }}>
                    Created: {note.createdAt ? new Date(note.createdAt).toLocaleString() : 'N/A'}
                  </small>
                  <br />
                  <button 
                    onClick={() => deleteNote(note.id)}
                    style={{ 
                      marginTop: '10px', 
                      padding: '5px 15px', 
                      cursor: 'pointer',
                      backgroundColor: '#ff4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px'
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </Authenticator>
  );
}

export default App
