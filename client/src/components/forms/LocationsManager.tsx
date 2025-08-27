import React, { useState, useEffect } from 'react';
import { Form, Button, Modal, Table, Spinner, Alert } from 'react-bootstrap';
import { Plus, Edit, Trash } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import type { Location } from '../../types/api';

interface LocationsManagerProps {
  onLocationCreated?: (location: Location) => void;
  onLocationUpdated?: (location: Location) => void;
  onLocationDeleted?: (locationId: string) => void;
}

const LocationsManager: React.FC<LocationsManagerProps> = ({
  onLocationCreated,
  onLocationUpdated,
  onLocationDeleted
}) => {
  const { user } = useAuth();
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [warehouse, setWarehouse] = useState('');
  const [aisle, setAisle] = useState('');
  const [shelf, setShelf] = useState('');
  const [level, setLevel] = useState('');

  // Load locations on component mount
  useEffect(() => {
    loadLocations();
  }, []);

  const loadLocations = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getLocations();
      setLocations(response);
    } catch (err) {
      console.error('Error loading locations:', err);
      setError('Error al cargar las ubicaciones. Intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  // Open modal for creating a new location
  const handleAddLocation = () => {
    setSelectedLocation(null);
    setName('');
    setDescription('');
    setWarehouse('Principal');
    setAisle('');
    setShelf('');
    setLevel('');
    setShowModal(true);
  };

  // Open modal for editing an existing location
  const handleEditLocation = (location: Location) => {
    setSelectedLocation(location);
    setName(location.name);
    setDescription(location.description || '');
    setWarehouse(location.warehouse);
    setAisle(location.aisle || '');
    setShelf(location.shelf || '');
    setLevel(location.level || '');
    setShowModal(true);
  };

  // Handle form submission (create or update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setError(null);

    const locationData = {
      name,
      description: description || undefined,
      warehouse,
      aisle: aisle || undefined,
      shelf: shelf || undefined,
      level: level || undefined,
      status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
      entityId: user?.entityId || ''
    };

    try {
      if (selectedLocation) {
        // Update existing location
        const updatedLocation = await api.updateLocation(selectedLocation.id, locationData);
        
        // Update locations list
        setLocations(prev => 
          prev.map(loc => loc.id === selectedLocation.id ? updatedLocation : loc)
        );
        
        if (onLocationUpdated) {
          onLocationUpdated(updatedLocation);
        }
      } else {
        // Create new location
        const newLocation = await api.createLocation(locationData);
        
        // Add new location to list
        setLocations(prev => [...prev, newLocation]);
        
        if (onLocationCreated) {
          onLocationCreated(newLocation);
        }
      }

      // Close modal and reset form
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error('Error saving location:', err);
      setError('Error al guardar la ubicación. Verifique los datos e intente nuevamente.');
    } finally {
      setFormLoading(false);
    }
  };

  // Reset form fields
  const resetForm = () => {
    setName('');
    setDescription('');
    setWarehouse('');
    setAisle('');
    setShelf('');
    setLevel('');
    setSelectedLocation(null);
  };

  // Handle location deletion
  const handleDeleteLocation = async (locationId: string) => {
    if (!window.confirm('¿Está seguro que desea eliminar esta ubicación?')) {
      return;
    }

    try {
      await api.deleteLocation(locationId);
      
      // Remove location from list
      setLocations(prev => prev.filter(loc => loc.id !== locationId));
      
      if (onLocationDeleted) {
        onLocationDeleted(locationId);
      }
    } catch (err) {
      console.error('Error deleting location:', err);
      alert('Error al eliminar la ubicación. Es posible que esté siendo utilizada por productos.');
    }
  };

  // Close modal and reset form
  const handleCloseModal = () => {
    setShowModal(false);
    resetForm();
    setError(null);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Gestión de Ubicaciones</h3>
        <Button variant="primary" onClick={handleAddLocation}>
          <Plus size={16} className="me-1" /> Nueva Ubicación
        </Button>
      </div>

      {loading ? (
        <div className="text-center p-4">
          <Spinner animation="border" />
        </div>
      ) : locations.length === 0 ? (
        <Alert variant="info">
          No hay ubicaciones registradas. Haga clic en "Nueva Ubicación" para agregar una.
        </Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Almacén</th>
              <th>Pasillo</th>
              <th>Estante</th>
              <th>Nivel</th>
              <th className="text-center" style={{ width: '150px' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {locations.map(location => (
              <tr key={location.id}>
                <td>{location.name}</td>
                <td>{location.warehouse}</td>
                <td>{location.aisle || '-'}</td>
                <td>{location.shelf || '-'}</td>
                <td>{location.level || '-'}</td>
                <td className="text-center">
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    className="me-2" 
                    onClick={() => handleEditLocation(location)}
                  >
                    <Edit size={16} />
                  </Button>
                  <Button 
                    variant="outline-danger" 
                    size="sm" 
                    onClick={() => handleDeleteLocation(location.id)}
                  >
                    <Trash size={16} />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedLocation ? 'Editar Ubicación' : 'Nueva Ubicación'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && (
            <Alert variant="danger">{error}</Alert>
          )}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Nombre *</Form.Label>
              <Form.Control 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                placeholder="Nombre de la ubicación"
                required
              />
              <Form.Text className="text-muted">
                Nombre descriptivo para identificar esta ubicación
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={2}
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descripción de la ubicación (opcional)"
              />
            </Form.Group>

            <div className="row">
              <Form.Group className="col-md-6 mb-3">
                <Form.Label>Almacén *</Form.Label>
                <Form.Control 
                  type="text" 
                  value={warehouse} 
                  onChange={(e) => setWarehouse(e.target.value)}
                  placeholder="Nombre del almacén"
                  required
                />
              </Form.Group>

              <Form.Group className="col-md-6 mb-3">
                <Form.Label>Pasillo</Form.Label>
                <Form.Control 
                  type="text" 
                  value={aisle} 
                  onChange={(e) => setAisle(e.target.value)}
                  placeholder="Número o identificador"
                />
              </Form.Group>
            </div>

            <div className="row">
              <Form.Group className="col-md-6 mb-3">
                <Form.Label>Estante</Form.Label>
                <Form.Control 
                  type="text" 
                  value={shelf} 
                  onChange={(e) => setShelf(e.target.value)}
                  placeholder="Número o identificador"
                />
              </Form.Group>

              <Form.Group className="col-md-6 mb-3">
                <Form.Label>Nivel</Form.Label>
                <Form.Control 
                  type="text" 
                  value={level} 
                  onChange={(e) => setLevel(e.target.value)}
                  placeholder="Número o identificador"
                />
              </Form.Group>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-3">
              <Button variant="secondary" onClick={handleCloseModal}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit" disabled={formLoading}>
                {formLoading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-1" />
                    Guardando...
                  </>
                ) : selectedLocation ? 'Actualizar' : 'Crear'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default LocationsManager;
