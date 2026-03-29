import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { treeAPI } from '../api/api'
import TreeView from '../components/TreeView'

function Tree() {
  const { familyId } = useParams()
  const navigate = useNavigate()
  const [trees, setTrees] = useState([])
  const [allPeople, setAllPeople] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedRoot, setSelectedRoot] = useState(0)

  useEffect(() => {
    loadTreeData()
  }, [familyId])

  const loadTreeData = async () => {
    try {
      setLoading(true)
      const response = await treeAPI.getFamily(familyId)
      setTrees(response.data.roots)
      setAllPeople(response.data.all_people)
      if (response.data.roots.length > 0) {
        setSelectedRoot(0)
      }
    } catch (err) {
      setError('Failed to load family tree')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-red-600">
          {error}
          <button
            onClick={() => navigate('/')}
            className="ml-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Back Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold">Family Tree</h1>
          <button
            onClick={() => navigate('/')}
            className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
          >
            Back
          </button>
        </div>

        {trees.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500 text-lg">No family tree data available. Add people first!</p>
          </div>
        ) : (
          <>
            {trees.length > 1 && (
              <div className="mb-6 flex gap-2 flex-wrap">
                {trees.map((tree, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedRoot(index)}
                    className={`px-4 py-2 rounded ${
                      selectedRoot === index
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    Root: {tree.name}
                  </button>
                ))}
              </div>
            )}

            {trees[selectedRoot] && (
              <div className="bg-white rounded-lg shadow p-4">
                <TreeView data={trees[selectedRoot]} />
              </div>
            )}

            {allPeople.length > 0 && (
              <div className="mt-8 bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold mb-4">All Members</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {allPeople.map((person) => (
                    <div
                      key={person.id}
                      className="p-4 border border-gray-200 rounded hover:shadow-lg transition-shadow"
                    >
                      <h3 className="font-bold">{person.name}</h3>
                      <p className="text-sm text-gray-600">{person.gender}</p>
                      {person.blood_group && (
                        <p className="text-sm text-gray-600">🩸 {person.blood_group}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Tree
