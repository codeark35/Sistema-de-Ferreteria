import React, { useState, useEffect } from 'react';
import { Form, Button, Modal, Table, Spinner, Alert } from 'react-bootstrap';
import { Plus, Edit, Trash } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import type { Brand } from '../../types/api';

interface BrandsManagerProps {
  onBrandCreated?: (brand: Brand) => void;
  onBrandUpdated?: (brand: Brand) => void;
  onBrandDeleted?: (brandId: string) => void;
}

const BrandsManager: React.FC<BrandsManagerProps> = ({
  onBrandCreated,
  onBrandUpdated,
  onBrandDeleted
}) => {
  const { user } = useAuth();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  // Load brands on component mount
  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getBrands();
      setBrands(response);
    } catch (err) {
      console.error('Error loading brands:', err);
      setError('Error al cargar las marcas. Intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  // Open modal for creating a new brand
  const handleAddBrand = () => {
    setSelectedBrand(null);
    setName('');
    setDescription('');
    setShowModal(true);
  };

  // Open modal for editing an existing brand
  const handleEditBrand = (brand: Brand) => {
    setSelectedBrand(brand);
    setName(brand.name);
    setDescription(brand.description || '');
    setShowModal(true);
  };

  // Handle form submission (create or update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setError(null);

    const brandData = {
      name,
      description: description || undefined,
      status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
      entityId: user?.entityId || ''
    };

    try {      
      if (selectedBrand) {
        // Update existing brand
        const updatedBrand = await api.updateBrand(selectedBrand.id, brandData);
        
        // Update brands list
        setBrands(prev => 
          prev.map(brand => brand.id === selectedBrand.id ? updatedBrand : brand)
        );
        
        if (onBrandUpdated) {
          onBrandUpdated(updatedBrand);
        }
      } else {
        // Create new brand
        const newBrand = await api.createBrand(brandData);
        
        // Add new brand to list
        setBrands(prev => [...prev, newBrand]);
        
        if (onBrandCreated) {
          onBrandCreated(newBrand);
        }
      }

      // Close modal and reset form
      setShowModal(false);
      setName('');
      setDescription('');
      setSelectedBrand(null);
    } catch (err) {
      console.error('Error saving brand:', err);
      setError('Error al guardar la marca. Verifique los datos e intente nuevamente.');
    } finally {
      setFormLoading(false);
    }
  };

  // Handle brand deletion
  const handleDeleteBrand = async (brandId: string) => {
    if (!window.confirm('¿Está seguro que desea eliminar esta marca?')) {
      return;
    }

    try {
      await api.deleteBrand(brandId);
      
      // Remove brand from list
      setBrands(prev => prev.filter(brand => brand.id !== brandId));
      
      if (onBrandDeleted) {
        onBrandDeleted(brandId);
      }
    } catch (err) {
      console.error('Error deleting brand:', err);
      alert('Error al eliminar la marca. Es posible que esté siendo utilizada por productos.');
    }
  };

  // Close modal and reset form
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedBrand(null);
    setError(null);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Gestión de Marcas</h3>
        <Button variant="primary" onClick={handleAddBrand}>
          <Plus size={16} className="me-1" /> Nueva Marca
        </Button>
      </div>

      {loading ? (
        <div className="text-center p-4">
          <Spinner animation="border" />
        </div>
      ) : brands.length === 0 ? (
        <Alert variant="info">
          No hay marcas registradas. Haga clic en "Nueva Marca" para agregar una.
        </Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Descripción</th>
              <th className="text-center" style={{ width: '150px' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {brands.map(brand => (
              <tr key={brand.id}>
                <td>{brand.name}</td>
                <td>{brand.description || '-'}</td>
                <td className="text-center">
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    className="me-2" 
                    onClick={() => handleEditBrand(brand)}
                  >
                    <Edit size={16} />
                  </Button>
                  <Button 
                    variant="outline-danger" 
                    size="sm" 
                    onClick={() => handleDeleteBrand(brand.id)}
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
            {selectedBrand ? 'Editar Marca' : 'Nueva Marca'}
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
                placeholder="Nombre de la marca"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3}
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descripción de la marca (opcional)"
              />
            </Form.Group>

            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={handleCloseModal}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit" disabled={formLoading}>
                {formLoading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-1" />
                    Guardando...
                  </>
                ) : selectedBrand ? 'Actualizar' : 'Crear'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default BrandsManager;
