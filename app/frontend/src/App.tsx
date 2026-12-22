import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import User from "./pages/User";
import Drive from "./pages/Drive";
import File from "./pages/File";

const App = () => (
  <Router>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/user" element={<User />} />
      <Route path="/drive" element={<Drive />} />
      <Route path="/file/:id" element={<File />} />    
      </Routes>
  </Router>
);

export default App;