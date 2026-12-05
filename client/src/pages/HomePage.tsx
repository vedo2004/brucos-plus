import { Link } from 'react-router'

export default function HomePage(){
    return(
    <div className="container py-5 text-center">
        <h1 className="display-5 fw bold">Brucos+</h1>
        <p className="lead">Student life web application</p>

        {/* Link to... prevents reloading the page like <a> does */}
        <Link to="/register" className="btn btn-primary btn-lg me-2">Get started</Link>
        <Link to="/login" className="btn btn-outline-primary btn-lg">Log in</Link>

        
    </div>
    )
}