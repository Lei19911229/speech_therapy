import React from 'react';
import { Navbar, Nav, Container, Image } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png'; // ✅ 导入你的图片（放在 src/assets 目录下）

const NavigationBar = () => {
  return (
    <Navbar bg="light" data-bs-theme="light" expand="lg">
      <Container>
        {/* ✅ Brand 部分，包含图片 + 文本 */}
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center">
          <Image
            src={logo}
            alt="Logo"
            width="30"
            height="30"
            className="me-2"
          />
          <span>
            Massey University</span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-navbar" />
        <Navbar.Collapse id="main-navbar">
          <Nav className="ms-auto">
            <Nav.Link as={Link} to="/">Home</Nav.Link>
            <Nav.Link href="https://salp.massey.ac.nz/resources">Resources</Nav.Link>
            <Nav.Link href="https://salp.massey.ac.nz/aboutUs">Our Team</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavigationBar;
