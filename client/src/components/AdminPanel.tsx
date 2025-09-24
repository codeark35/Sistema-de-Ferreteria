import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Spinner, Badge, InputGroup, Tabs, Tab } from 'react-bootstrap';
import { Shield, Plus, Edit, Trash2, Search, Users, Building, Key, UserPlus, Settings } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { AuthContext } from '../contexts/AuthContext';
import CreateUserForm from './CreateUserForm';
import EditUserForm from './EditUserForm';
import { CreateEntityForm } from './CreateEntityForm';
import EditEntityForm from './EditEntityForm';
import type { User, Entity, UserPaginatedResponse, EntityPaginatedResponse } from '../types/api';
import apiService from '../services/api-admin';

export const AdminPanel: React.FC = () => {
  const authContext = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState<'users' | 'entities'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [entitiesLoading, setEntitiesLoading] = useState(false);
  const [showCreateUserForm, setShowCreateUserForm] = useState(false);
  const [showEditUserForm, setShowEditUserForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showCreateEntityForm, setShowCreateEntityForm] = useState(false);
  const [showEditEntityForm, setShowEditEntityForm] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const response: UserPaginatedResponse = await apiService.getUsers({
        page: currentPage,
        limit: 10,
        search: searchTerm || undefined,
      });
      setUsers(response.items || []);
      setTotalPages(response.meta?.totalPages || 1);
      setTotalItems(response.meta?.totalItems || 0);
    } catch {
      toast.error('Error al cargar usuarios');
    } finally {
      setUsersLoading(false);
    }
  }, [currentPage, searchTerm]);

  const loadEntities = useCallback(async () => {
    setEntitiesLoading(true);
    try {
      const response: EntityPaginatedResponse = await apiService.getEntities({
        page: currentPage,
        limit: 10,
        search: searchTerm || undefined,
      });
      setEntities(response.items || []);
      setTotalPages(response.meta?.totalPages || 1);
      setTotalItems(response.meta?.totalItems || 0);
    } catch {
      toast.error('Error al cargar entidades');
    } finally {
      setEntitiesLoading(false);
    }
  }, [currentPage, searchTerm]);

  useEffect(() => {
    if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'entities') {
      loadEntities();
    }
    // No cargar datos para 'memberships' ya que MembershipManagement maneja su propio estado
  }, [activeTab, loadUsers, loadEntities]);

  // Mostrar el panel si el usuario es administrador o manager
  if (!authContext?.user || !['admin', 'manager'].includes(authContext.user.role)) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={6}>
            <Card className="text-center border-0 shadow-lg">
              <Card.Body className="p-5">
                <Shield size={64} className="text-danger mb-3" />
                <h3 className="text-danger mb-3">Acceso Denegado</h3>
                <p className="text-muted mb-0">
                  Solo los administradores y managers pueden acceder a este panel.
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  const isAdmin = authContext.user.role === 'admin';

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
      try {
        await apiService.deleteUser(userId);
        toast.success('Usuario eliminado exitosamente');
        loadUsers();
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Error al eliminar usuario';
        toast.error(errorMessage);
      }
    }
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setShowEditUserForm(true);
  };

  const handleUpdateUserSuccess = () => {
    loadUsers();
    setShowEditUserForm(false);
    setSelectedUser(null);
  };

  const handleDeleteEntity = async (entityId: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta entidad?')) {
      try {
        await apiService.deleteEntity(entityId);
        toast.success('Entidad eliminada exitosamente');
        loadEntities();
      } catch {
        toast.error('Error al eliminar entidad');
      }
    }
  };

  const handleEditEntity = (entity: Entity) => {
    setSelectedEntity(entity);
    setShowEditEntityForm(true);
  };

  const handleUpdateEntitySuccess = () => {
    loadEntities();
    toast.success('Entidad actualizada exitosamente');
  };

  const handleResetPassword = async (userId: string) => {
    const newPassword = window.prompt('Ingresa la nueva contraseña:');
    if (newPassword) {
      try {
        await apiService.resetUserPassword(userId, newPassword);
        toast.success('Contraseña reseteada exitosamente');
      } catch {
        toast.error('Error al resetear contraseña');
      }
    }
  };

  const getStatusBadge = (status: string) => {
    return status === 'ACTIVE' ? 'success' : 'danger';
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return 'primary';
      case 'manager':
        return 'warning';
      case 'employee':
        return 'info';
      default:
        return 'secondary';
    }
  };

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <div className="page-header mb-4">
        <Row className="align-items-center">
          <Col>
            <h2 className="d-flex align-items-center gap-2">
              <Shield size={32} className="text-primary" />
              Panel de {isAdmin ? 'Administración' : 'Gestión'}
            </h2>
            <p className="mb-0 text-muted">
              {isAdmin ? 'Gestiona usuarios y entidades del sistema' : 'Gestiona usuarios de tu entidad'}
            </p>
          </Col>
          <Col xs="auto">
            <Badge bg={isAdmin ? "primary" : "warning"} className="fs-6 px-3 py-2">
              <Settings size={16} className="me-1" />
              {isAdmin ? 'Administrador' : 'Manager'}
            </Badge>
          </Col>
        </Row>
      </div>

      {/* Tabs Navigation */}
      <Card className="border-0 shadow-sm mb-4">
        <Card.Body className="p-0">
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => {
              setActiveTab(k as 'users' | 'entities');
              setCurrentPage(1);
              setSearchTerm('');
              setShowCreateUserForm(false);
              setShowEditUserForm(false);
              setSelectedUser(null);
              setShowCreateEntityForm(false);
              setShowEditEntityForm(false);
              setSelectedEntity(null);
            }}
            className="nav-tabs-custom"
          >
            <Tab eventKey="users" title={
              <span className="d-flex align-items-center gap-2">
                <Users size={16} />
                Usuarios
                {activeTab === 'users' && totalItems > 0 && (
                  <Badge bg="primary" pill>{totalItems}</Badge>
                )}
              </span>
            }>
              <div className="p-4">
                <Row className="mb-4">
                  <Col md={6}>
                    <InputGroup>
                      <InputGroup.Text>
                        <Search size={16} />
                      </InputGroup.Text>
                      <Form.Control
                        type="text"
                        placeholder="Buscar usuarios..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </InputGroup>
                  </Col>
                  <Col md={6} className="text-end">
                    <Button
                      variant="primary"
                      onClick={() => setShowCreateUserForm(true)}
                    >
                      <UserPlus size={16} className="me-1" />
                      Nuevo Usuario
                    </Button>
                  </Col>
                </Row>

                {usersLoading ? (
                  <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" />
                    <p className="mt-2 text-muted">Cargando usuarios...</p>
                  </div>
                ) : (
                  <Card className="border-0">
                    <div className="table-responsive">
                      <Table hover className="align-middle table-striped">
                        <thead className="table-dark">
                          <tr>
                            <th>Usuario</th>
                            <th>Email</th>
                            <th>Rol</th>
                            <th>Estado</th>
                            <th>Entidad</th>
                            <th>Acciones</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users && users.length > 0 ? users.map((user) => (
                            <tr key={user.id}>
                              <td>
                                <div>
                                  <div className="fw-semibold text-dark">
                                    {user.firstName} {user.lastName}
                                  </div>
                                  <small className="text-muted">@{user.username}</small>
                                </div>
                              </td>
                              <td className="text-dark">{user.email}</td>
                              <td>
                                <Badge bg={getRoleBadge(user.role)} className="fw-semibold">
                                  {user.role === 'admin' ? 'Administrador' : 
                                   user.role === 'manager' ? 'Gerente' : 'Empleado'}
                                </Badge>
                              </td>
                              <td>
                                <Badge bg={getStatusBadge(user.status)} className="fw-semibold">
                                  {user.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                                </Badge>
                              </td>
                              <td>
                                <small className="text-dark fw-medium">
                                  {user.entity?.name || 'Sin entidad'}
                                </small>
                              </td>
                              <td>
                                <div className="btn-group btn-group-sm">
                                  <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    onClick={() => handleEditUser(user)}
                                    title="Editar usuario"
                                  >
                                    <Edit size={14} />
                                  </Button>
                                  <Button
                                    variant="outline-primary"
                                    size="sm"
                                    onClick={() => handleResetPassword(user.id)}
                                    title="Resetear contraseña"
                                  >
                                    <Key size={14} />
                                  </Button>
                                  {isAdmin && (
                                    <Button
                                      variant="outline-danger"
                                      size="sm"
                                      onClick={() => handleDeleteUser(user.id)}
                                      title="Eliminar usuario"
                                    >
                                      <Trash2 size={14} />
                                    </Button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )) : (
                            <tr>
                              <td colSpan={6} className="text-center py-4 text-muted">
                                No hay usuarios para mostrar
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </Table>
                    </div>
                  </Card>
                )}
              </div>
            </Tab>

            {isAdmin && (
              <Tab eventKey="entities" title={
                <span className="d-flex align-items-center gap-2">
                  <Building size={16} />
                  Entidades
                  {activeTab === 'entities' && totalItems > 0 && (
                    <Badge bg="primary" pill>{totalItems}</Badge>
                  )}
                </span>
              }>
                <div className="p-4">
                  <Row className="mb-4">
                    <Col md={6}>
                      <InputGroup>
                        <InputGroup.Text>
                          <Search size={16} />
                        </InputGroup.Text>
                        <Form.Control
                          type="text"
                          placeholder="Buscar entidades..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </InputGroup>
                    </Col>
                    <Col md={6} className="text-end">
                      <Button
                        variant="primary"
                        onClick={() => setShowCreateEntityForm(true)}
                      >
                        <Plus size={16} className="me-1" />
                        Nueva Entidad
                      </Button>
                    </Col>
                  </Row>

                  {entitiesLoading ? (
                    <div className="text-center py-5">
                      <Spinner animation="border" variant="primary" />
                      <p className="mt-2 text-muted">Cargando entidades...</p>
                    </div>
                  ) : (
                    <Card className="border-0">
                      <div className="table-responsive">
                        <Table hover className="align-middle table-striped">
                          <thead className="table-dark">
                            <tr>
                              <th>Entidad</th>
                              <th>Razón Social</th>
                              <th>Estado</th>
                              <th>Teléfono</th>
                              <th>Dirección</th>
                              <th>Acciones</th>
                            </tr>
                          </thead>
                          <tbody>
                            {entities && entities.length > 0 ? entities.map((entity) => (
                              <tr key={entity.id}>
                                <td>
                                  <div className="fw-semibold text-dark">{entity.name}</div>
                                </td>
                                <td className="text-dark">{entity.businessName || 'No especificada'}</td>
                                <td>
                                  <Badge bg={getStatusBadge(entity.status)} className="fw-semibold">
                                    {entity.status === 'ACTIVE' ? 'Activa' : 'Inactiva'}
                                  </Badge>
                                </td>
                                <td>
                                  <small className="text-dark">
                                    {entity.phone || 'No especificado'}
                                  </small>
                                </td>
                                <td>
                                  <small className="text-dark">
                                    {entity.address || 'No especificada'}
                                  </small>
                                </td>
                                <td>
                                  <div className="btn-group btn-group-sm">
                                    <Button
                                      variant="outline-primary"
                                      size="sm"
                                      onClick={() => handleEditEntity(entity)}
                                      title="Editar entidad"
                                    >
                                      <Edit size={14} />
                                    </Button>
                                    <Button
                                      variant="outline-danger"
                                      size="sm"
                                      onClick={() => handleDeleteEntity(entity.id)}
                                      title="Eliminar entidad"
                                    >
                                      <Trash2 size={14} />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            )) : (
                              <tr>
                                <td colSpan={6} className="text-center py-4 text-muted">
                                  No hay entidades para mostrar
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </Table>
                      </div>
                    </Card>
                  )}
                </div>
              </Tab>
            )}
          </Tabs>
        </Card.Body>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <Row className="justify-content-center">
          <Col xs="auto">
            <div className="d-flex gap-2">
              <Button
                variant="outline-primary"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                Anterior
              </Button>
              <span className="align-self-center px-3">
                Página {currentPage} de {totalPages}
              </span>
              <Button
                variant="outline-primary"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                Siguiente
              </Button>
            </div>
          </Col>
        </Row>
      )}

      {/* Modals */}
      <CreateUserForm
        show={showCreateUserForm}
        onHide={() => setShowCreateUserForm(false)}
        onSuccess={() => {
          setShowCreateUserForm(false);
          loadUsers();
          toast.success('Usuario creado exitosamente');
        }}
      />

      <EditUserForm
        show={showEditUserForm}
        onHide={() => setShowEditUserForm(false)}
        user={selectedUser}
        onSuccess={handleUpdateUserSuccess}
      />

      {isAdmin && (
        <CreateEntityForm
          show={showCreateEntityForm}
          onHide={() => setShowCreateEntityForm(false)}
          onSuccess={() => {
            setShowCreateEntityForm(false);
            loadEntities();
            toast.success('Entidad creada exitosamente');
          }}
        />
      )}

      {isAdmin && (
        <EditEntityForm
          show={showEditEntityForm}
          onHide={() => setShowEditEntityForm(false)}
          entity={selectedEntity}
          onSuccess={handleUpdateEntitySuccess}
        />
      )}
    </Container>
  );
};

export default AdminPanel;