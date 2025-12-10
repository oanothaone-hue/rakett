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
        <div className="min-h-screen bg-gray-50 py-8 px-4">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-lg shadow">
              <h1 className="text-3xl font-bold text-gray-900">Notes App</h1>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  👤 {user?.signInDetails?.loginId}
                </span>
                <button 
                  onClick={signOut}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg transition-colors font-medium"
                >
                  Sign Out
                </button>
              </div>
            </div>
            
            {/* Create Note Form */}
            <div className="mb-8 bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Create a New Note</h2>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Note title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
                <textarea
                  placeholder="Note content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all min-h-[120px] resize-y"
                />
                <button 
                  onClick={createNote}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                >
                  Save Note
                </button>
              </div>
            </div>

            {/* Notes List */}
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                Your Notes ({notes.length})
              </h2>
              {notes.length === 0 ? (
                <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500">
                  No notes yet. Create one above!
                </div>
              ) : (
                <div className="space-y-4">
                  {notes.map((note) => (
                    <div 
                      key={note.id} 
                      className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow"
                    >
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {note.title}
                      </h3>
                      <p className="text-gray-700 mb-3 whitespace-pre-wrap">
                        {note.content}
                      </p>
                      <div className="flex items-center justify-between">
                        <small className="text-gray-500">
                          Created: {note.createdAt ? new Date(note.createdAt).toLocaleString() : 'N/A'}
                        </small>
                        <button 
                          onClick={() => deleteNote(note.id)}
                          className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Authenticator>
  );
}

export default App
