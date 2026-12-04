import React, { useState } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import './index.css';

import Header from './Structure/header.jsx'
import Body from './Structure/body.jsx'
import Footer from './Structure/footer.jsx'
import Mapa from './App.jsx'
import Login from './Forms/login.jsx'
import Register from './Forms/register.jsx';

import Favorites from './UserFunctions/favorites.jsx';
import Configuration from './UserFunctions/configuration.jsx';
import MenuUser from './UserFunctions/menuUser.jsx';
import Suscription from './UserFunctions/Suscription.jsx';
import AddBusiness from './UserFunctions/AddBusiness.jsx.jsx';
import MisNegocios from './UserFunctions/MisNegocios.jsx';
import EditBusiness from './UserFunctions/EditBusiness.jsx';

import AdminDashboard from './adminFunctions/AdminDashboard.jsx';

import HotelDetails from './Pages/hotel-details.jsx';
import RestauranteDetails from './Pages/restaurante-details.jsx';
import SitioDetails from './Pages/sitio-details.jsx';

document.documentElement.dataset.theme =
  localStorage.getItem('pivotTheme') === 'dark' ? 'dark' : 'light';

const App = () => {
  const [currentView, setCurrentView] = useState('hoteles');


  const PaginaPrincipal = () => (
    <>
      <Header changeView={setCurrentView} />
      <Body currentView={currentView} />
      <Mapa />
      <Footer />
    </>
  );

  const PaginaDetalle = () => (
    <>
      <Header changeView={setCurrentView} />
      <div className="detail-page"><Outlet /></div>
    </>
  );

  return (
    <Router>
      <Routes>
        <Route path="/" element={<PaginaPrincipal />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/configuration" element={<Configuration />} />
        <Route path="/menuUser" element={<MenuUser />} />
        <Route path="/suscription" element={<Suscription />} />
        <Route path="/addBusiness" element={<AddBusiness />} />
        <Route path="/misNegocios" element={<MisNegocios />} />
        <Route path="/editBusiness/:id" element={<EditBusiness />} />

        <Route path="/admindashboard" element={<AdminDashboard />} />

        <Route element={<PaginaDetalle />}>
          <Route path="hotel/:id" element={<HotelDetails />} />
          <Route path="restaurante/:id" element={<RestauranteDetails />} />
          <Route path="sitio/:id" element={<SitioDetails />} />
        </Route>

      </Routes>
    </Router>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)