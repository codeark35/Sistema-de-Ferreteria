import React, { useState, useEffect, useCallback } from 'react';
import { Card, Row, Col, Table, Button, Modal, Form, Badge, Alert, Spinner, InputGroup } from 'react-bootstrap';
import { Users, Crown, Edit3, Plus, Search } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import membershipService from '../services/membershipService';
import apiService from '../services/api-admin';
import type { MembershipPlan, Membership } from '../services/membershipService';
import type { User as ApiUser } from '../types/api';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  entity?: {
    id: string;
    name: string;
  };
  memberships?: Membership[];
  currentMembership?: Membership;
}

const MembershipManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [isAssigning, setIsAssigning] = useState(false);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);

  // Formulario de asignación
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [customDuration, setCustomDuration] = useState<number>(30);

  useEffect(() => {
    loadUsers();
    loadPlans();
  }, []);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('🔵 Iniciando carga simplificada de usuarios...');
      
      // Primero intentamos cargar solo usuarios básicos
      const allUsersResponse = await apiService.getUsers({ limit: 100 });
      console.log('✅ Usuarios básicos cargados:', allUsersResponse);
      
      const basicUsers = allUsersResponse.items.map((user: ApiUser) => ({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        entity: user.entity ? { id: user.entity.id, name: user.entity.name } : undefined,
        currentMembership: undefined,
        memberships: []
      }));

      console.log(`✅ Total de usuarios básicos: ${basicUsers.length}`);
      setUsers(basicUsers);
      
      // Intentar cargar membresías en segundo plano (sin fallar si hay error)
      try {
        console.log('🔵 Intentando cargar membresías...');
        const membershipResponse = await membershipService.getUsersWithMemberships({ limit: 100 });
        console.log('✅ Membresías cargadas:', membershipResponse);
        
        // Actualizar usuarios con información de membresía
        const updatedUsers = basicUsers.map(user => {
          const userMembership = membershipResponse.data.find(m => 
            m.user.id === user.id && m.status === 'ACTIVE'
          );
          
          if (userMembership) {
            return {
              ...user,
              currentMembership: userMembership,
              memberships: [userMembership]
            };
          }
          return user;
        });
        
        setUsers(updatedUsers);
        console.log(`✅ Usuarios actualizados con membresías: ${updatedUsers.length}`);
        
      } catch (membershipErr) {
        console.warn('⚠️ No se pudieron cargar las membresías:', membershipErr);
        // Continuar con usuarios básicos
      }
      
    } catch (err) {
      console.error('❌ Error loading users:', err);
      
      let errorMessage = 'Error al cargar los usuarios';
      
      // Manejo simplificado de errores
      if (typeof err === 'string') {
        errorMessage = err;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPlans = async () => {
    try {
      const plansData = await membershipService.getPlans();
      setPlans(plansData);
      if (plansData.length > 0) {
        setSelectedPlanId(plansData[0].id);
      }
    } catch (err) {
      console.error('Error loading plans:', err);
    }
  };

  const filterUsers = useCallback(() => {
    let filtered = users;

    if (searchTerm) {
      filtered = filtered.filter(user => 
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.entity?.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterRole !== 'all') {
      filtered = filtered.filter(user => user.role === filterRole);
    }

    setFilteredUsers(filtered);
  }, [users, searchTerm, filterRole]);

  useEffect(() => {
    filterUsers();
  }, [filterUsers]);

  const handleAssignMembership = async () => {
    if (!selectedUser || !selectedPlanId) return;

    try {
      setIsAssigning(true);
      
      // Si el usuario ya tiene una membresía activa, cancelarla primero
      if (selectedUser.currentMembership && 
          selectedUser.currentMembership.status === 'ACTIVE') {
        try {
          console.log('Cancelando membresía anterior:', selectedUser.currentMembership.id);
          await membershipService.cancelMembership(selectedUser.currentMembership.id, {
            reason: 'Asignación de nueva membresía',
            adminNotes: 'Membresía cancelada automáticamente al asignar nueva membresía'
          });
          console.log('Membresía anterior cancelada exitosamente');
        } catch (cancelError) {
          console.error('Error al cancelar membresía anterior:', cancelError);
          // Mostrar advertencia pero continuar
          toast.error('Advertencia: No se pudo cancelar la membresía anterior automáticamente', {
            duration: 6000
          });
        }
      }
      
      // Asignar nueva membresía usando la API real
      console.log('Asignando nueva membresía:', { userId: selectedUser.id, planId: selectedPlanId });
      await membershipService.assignMembership({
        userId: selectedUser.id,
        planId: selectedPlanId,
        adminNotes: `Asignado manualmente por administrador. ${selectedUser.currentMembership ? 'Membresía anterior cancelada automáticamente.' : ''}`
      });

      toast.success(selectedUser.currentMembership ? 
        'Membresía actualizada correctamente. La membresía anterior fue cancelada.' : 
        'Membresía asignada correctamente'
      );
      
      // Esperar un momento para que el backend procese los cambios
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Recargar los datos
      await loadUsers();
      
      // Cerrar modal
      setShowAssignModal(false);
      setSelectedUser(null);
      
    } catch (err) {
      console.error('Error assigning membership:', err);
      toast.error('Error al asignar la membresía');
    } finally {
      setIsAssigning(false);
    }
  };

  const openAssignModal = (user: User) => {
    setSelectedUser(user);
    setShowAssignModal(true);
    if (user.currentMembership && plans.length > 0) {
      const currentPlan = plans.find(p => p.id === user.currentMembership?.plan.id);
      if (currentPlan) {
        setSelectedPlanId(currentPlan.id);
      }
    }
  };

  const getMembershipBadge = (membership?: Membership) => {
    if (!membership) {
      return <Badge bg="secondary">Sin membresía</Badge>;
    }

    const colors: Record<string, string> = {
      DEMO: 'warning',
      BASIC: 'info',
      PROFESSIONAL: 'success',
      ENTERPRISE: 'primary'
    };

    const isExpired = membership.expirationDate && new Date(membership.expirationDate) < new Date();
    
    return (
      <Badge bg={isExpired ? 'danger' : colors[membership.plan.type] || 'secondary'}>
        {membership.plan.name}
        {isExpired && ' (Expirado)'}
      </Badge>
    );
  };

  const getExpirationStatus = (membership?: Membership) => {
    if (!membership?.expirationDate) return 'N/A';
    
    const expirationDate = new Date(membership.expirationDate);
    const now = new Date();
    const daysUntilExpiration = Math.ceil((expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiration < 0) {
      return (
        <div className="text-danger">
          <div>Expiró hace {Math.abs(daysUntilExpiration)} días</div>
          <small>{format(expirationDate, 'dd/MM/yyyy')}</small>
        </div>
      );
    } else if (daysUntilExpiration <= 7) {
      return (
        <div className="text-warning">
          <div>Expira en {daysUntilExpiration} días</div>
          <small>{format(expirationDate, 'dd/MM/yyyy')}</small>
        </div>
      );
    } else {
      return (
        <div className="text-success">
          <div>Activa</div>
          <small>{format(expirationDate, 'dd/MM/yyyy')}</small>
        </div>
      );
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center p-5">
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">Cargando usuarios...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger" className="m-3">
        <Alert.Heading>Error</Alert.Heading>
        {error}
        <hr />
        <Button variant="outline-danger" onClick={loadUsers}>
          Reintentar
        </Button>
      </Alert>
    );
  }

  return (
    <div className="p-4">
      <Row className="mb-4">
        <Col>
          <div className="d-flex align-items-center mb-3">
            <Crown className="me-2" size={24} />
            <h5 className="mb-0 fw-bold">Gestión de Membresías</h5>
          </div>
          <p className="text-muted mb-0">Asignar y administrar planes de membresía</p>
        </Col>
      </Row>

      {/* Filtros y búsqueda */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={6}>
              <InputGroup>
                <InputGroup.Text>
                  <Search size={16} />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Buscar por nombre, email o entidad..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col md={3}>
              <Form.Select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
              >
                <option value="all">Todos los roles</option>
                <option value="admin">Administrador</option>
                <option value="manager">Manager</option>
                <option value="user">Usuario</option>
              </Form.Select>
            </Col>
            <Col md={3}>
              <Button variant="primary" onClick={() => setShowAssignModal(true)}>
                <Plus size={16} className="me-1" />
                Nuevo
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Tabla de usuarios */}
      <Card>
        <Card.Header className="bg-white border-bottom-0 pb-0">
          <div className="d-flex justify-content-between align-items-center">
            <h6 className="mb-0">Lista de Usuarios</h6>
            <Badge bg="info">{filteredUsers.length} usuarios</Badge>
          </div>
        </Card.Header>
        <Card.Body className="p-0">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-5">
              <Users size={48} className="text-muted mb-3" />
              <h6>No se encontraron usuarios</h6>
              <p className="text-muted">
                {searchTerm ? 'Intenta con otros términos de búsqueda' : 'No hay usuarios registrados'}
              </p>
            </div>
          ) : (
            <Table responsive hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Usuario</th>
                  <th>Entidad</th>
                  <th>Membresía Actual</th>
                  <th>Expiración</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="avatar bg-primary text-white rounded-circle me-3 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                          {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                        </div>
                        <div>
                          <div className="fw-medium text-dark">{user.firstName} {user.lastName}</div>
                          <div className="text-muted small">{user.email}</div>
                          <Badge bg="outline-secondary" text="dark" className="small">
                            {user.role}
                          </Badge>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="fw-medium">
                        {user.entity ? user.entity.name : 'Sin entidad'}
                      </div>
                    </td>
                    <td>
                      {getMembershipBadge(user.currentMembership)}
                    </td>
                    <td>
                      {getExpirationStatus(user.currentMembership)}
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => openAssignModal(user)}
                        >
                          <Edit3 size={14} className="me-1" />
                          {user.currentMembership ? 'Modificar' : 'Asignar'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Modal de asignación */}
      <Modal show={showAssignModal} onHide={() => setShowAssignModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <Crown className="me-2" size={20} />
            {selectedUser?.currentMembership ? 'Modificar Membresía' : 'Asignar Membresía'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUser && (
            <>
              <div className="mb-4 p-3 bg-light rounded">
                <h6 className="fw-bold mb-2">Usuario Seleccionado</h6>
                <div className="d-flex align-items-center">
                  <div className="avatar bg-primary text-white rounded-circle me-3 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                    {selectedUser.firstName.charAt(0)}{selectedUser.lastName.charAt(0)}
                  </div>
                  <div>
                    <div className="fw-medium">{selectedUser.firstName} {selectedUser.lastName}</div>
                    <div className="text-muted">{selectedUser.email}</div>
                    {selectedUser.entity && (
                      <div className="text-muted small">{selectedUser.entity.name}</div>
                    )}
                  </div>
                </div>
                {selectedUser.currentMembership && (
                  <div className="mt-3 p-3 bg-warning bg-opacity-10 border border-warning rounded">
                    <div className="d-flex align-items-start">
                      <Crown size={16} className="text-warning me-2 mt-1" />
                      <div>
                        <small className="text-warning fw-bold">Membresía actual:</small>
                        <div className="mb-2">{getMembershipBadge(selectedUser.currentMembership)}</div>
                        <small className="text-muted d-block">
                          <strong>⚠️ Importante:</strong> Al asignar una nueva membresía, la membresía actual será cancelada automáticamente, 
                          incluso si aún no ha vencido. Esto evita tener membresías múltiples activas.
                        </small>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Form>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Plan de Membresía</Form.Label>
                      <Form.Select
                        value={selectedPlanId || ''}
                        onChange={(e) => setSelectedPlanId(parseInt(e.target.value))}
                      >
                        {plans.map((plan) => (
                          <option key={plan.id} value={plan.id}>
                            {plan.name} - ${plan.price}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Duración Personalizada (días)</Form.Label>
                      <Form.Control
                        type="number"
                        min="1"
                        max="365"
                        value={customDuration}
                        onChange={(e) => setCustomDuration(parseInt(e.target.value) || 30)}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                {selectedPlanId && (
                  <div className="bg-info bg-opacity-10 p-3 rounded mb-3">
                    <h6 className="fw-bold text-info">Vista Previa de la Nueva Membresía</h6>
                    <div className="small">
                      <div><strong>Plan:</strong> {plans.find(p => p.id === selectedPlanId)?.name}</div>
                      <div><strong>Duración:</strong> {customDuration} días</div>
                      <div><strong>Precio:</strong> ${plans.find(p => p.id === selectedPlanId)?.price}</div>
                      <div><strong>Expira el:</strong> {format(new Date(Date.now() + customDuration * 24 * 60 * 60 * 1000), 'dd/MM/yyyy')}</div>
                    </div>
                    {selectedUser?.currentMembership && (
                      <div className="mt-2 pt-2 border-top">
                        <small className="text-info">
                          <strong>Proceso:</strong>
                          <br />1. La membresía actual "{selectedUser.currentMembership.plan.name}" será cancelada
                          <br />2. Se asignará la nueva membresía "{plans.find(p => p.id === selectedPlanId)?.name}"
                        </small>
                      </div>
                    )}
                  </div>
                )}
              </Form>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAssignModal(false)}>
            Cancelar
          </Button>
          <Button 
            variant="primary" 
            onClick={handleAssignMembership}
            disabled={isAssigning || !selectedPlanId}
          >
            {isAssigning && <Spinner animation="border" size="sm" className="me-2" />}
            {selectedUser?.currentMembership ? 'Modificar Membresía' : 'Asignar Membresía'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default MembershipManagement;