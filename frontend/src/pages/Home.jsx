import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { familyAPI, personAPI } from '../api/api'
import PersonCard from '../components/PersonCard'
import Modal from '../components/Modal'

function Home() {
  const [families, setFamilies] = useState([])
  const [selectedFamily, setSelectedFamily] = useState(null)
  const [people, setPeople] = useState([])
  const [showAddFamily, setShowAddFamily] = useState(false)
  const [showAddPerson, setShowAddPerson] = useState(false)
  const [familyName, setFamilyName] = useState('')
  const [personForm, setPersonForm] = useState({
    name: '',
    birthdate: '',
    gender: 'male',
    blood_group: '',
    bio: '',
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadFamilies()
  }, [])

  const loadFamilies = async () => {
    try {
      setLoading(true)
      const response = await familyAPI.list()
      setFamilies(response.data)
      if (response.data.length > 0) {
        selectFamily(response.data[0])
      }
    } catch (err) {
      setError('Failed to load families')
    } finally {
      setLoading(false)
    }
  }

  const selectFamily = async (family) => {
    setSelectedFamily(family)
    try {
      const response = await personAPI.list(family.id)
      setPeople(response.data)
    } catch (err) {
      setError('Failed to load people')
    }
  }

  const handleAddFamily = async () => {
    if (!familyName.trim()) return
    try {
      const response = await familyAPI.create(familyName)
      setFamilies([...families, response.data])
      setFamilyName('')
      setShowAddFamily(false)
    } catch (err) {
      setError('Failed to create family')
    }
  }

  const handleAddPerson = async () => {
    if (!selectedFamily || !personForm.name.trim()) return
    try {
      const response = await personAPI.add(selectedFamily.id, {
        ...personForm,
        birthdate: new Date(personForm.birthdate).toISOString(),
      })
      setPeople([...people, response.data])
      setPersonForm({
        name: '',
        birthdate: '',
        gender: 'male',
        blood_group: '',
        bio: '',
      })
      setShowAddPerson(false)
    } catch (err) {
      setError('Failed to add person')
    }
  }

  const handleDeleteFamily = async (familyId) => {
    if (window.confirm('Are you sure?')) {
      try {
        await familyAPI.delete(familyId)
        setFamilies(families.filter(f => f.id !== familyId))
        if (selectedFamily?.id === familyId) {
          setSelectedFamily(null)
          setPeople([])
        }
      } catch (err) {
        setError('Failed to delete family')
      }
    }
  }

  const handleDeletePerson = async (personId) => {
    if (window.confirm('Are you sure?')) {
      try {
        await personAPI.delete(selectedFamily.id, personId)
        setPeople(people.filter(p => p.id !== personId))
      } catch (err) {
        setError('Failed to delete person')
      }
    }
  }

  const filteredPeople = people.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8">Your Family Trees</h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Families Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-4">
              <h2 className="text-xl font-bold mb-4">Families</h2>
              <button
                onClick={() => setShowAddFamily(true)}
                className="w-full bg-blue-600 text-white py-2 rounded mb-4 hover:bg-blue-700"
              >
                + New Family
              </button>

              <div className="space-y-2">
                {families.map((family) => (
                  <div
                    key={family.id}
                    className={`p-3 rounded cursor-pointer transition ${
                      selectedFamily?.id === family.id
                        ? 'bg-blue-100 border-l-4 border-blue-600'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    <button
                      onClick={() => selectFamily(family)}
                      className="w-full text-left font-medium"
                    >
                      {family.name}
                    </button>
                    <div className="flex gap-2 mt-2 text-xs">
                      <Link
                        to={`/family/${family.id}/tree`}
                        className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600 flex-1 text-center"
                      >
                        View Tree
                      </Link>
                      <button
                        onClick={() => handleDeleteFamily(family.id)}
                        className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 flex-1"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* People List */}
          <div className="lg:col-span-3">
            {selectedFamily ? (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">{selectedFamily.name} Members</h2>
                  <button
                    onClick={() => setShowAddPerson(true)}
                    className="bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700"
                  >
                    + Add Person
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="Search people..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {filteredPeople.map((person) => (
                    <div key={person.id} className="relative">
                      <PersonCard
                        person={person}
                        familyId={selectedFamily.id}
                        onClick={() => {
                          // Handle card click if needed
                        }}
                      />
                      <button
                        onClick={() => handleDeletePerson(person.id)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                {filteredPeople.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No people found in this family
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-6 text-center py-12">
                <p className="text-gray-500 mb-4">No families yet. Create one to get started!</p>
              </div>
            )}
          </div>
        </div>

        {/* Add Family Modal */}
        <Modal
          isOpen={showAddFamily}
          title="Create New Family"
          onClose={() => setShowAddFamily(false)}
        >
          <input
            type="text"
            placeholder="Family name"
            value={familyName}
            onChange={(e) => setFamilyName(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-2">
            <button
              onClick={handleAddFamily}
              className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
            >
              Create
            </button>
            <button
              onClick={() => setShowAddFamily(false)}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </Modal>

        {/* Add Person Modal */}
        <Modal
          isOpen={showAddPerson}
          title="Add Family Member"
          onClose={() => setShowAddPerson(false)}
        >
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Name"
              value={personForm.name}
              onChange={(e) =>
                setPersonForm({ ...personForm, name: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="date"
              value={personForm.birthdate}
              onChange={(e) =>
                setPersonForm({ ...personForm, birthdate: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={personForm.gender}
              onChange={(e) =>
                setPersonForm({ ...personForm, gender: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <select
              value={personForm.blood_group}
              onChange={(e) =>
                setPersonForm({ ...personForm, blood_group: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Blood Group</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
            </select>
            <textarea
              placeholder="Bio"
              value={personForm.bio}
              onChange={(e) =>
                setPersonForm({ ...personForm, bio: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddPerson}
                className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700"
              >
                Add Person
              </button>
              <button
                onClick={() => setShowAddPerson(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  )
}

export default Home
