import {Link} from 'react-router'

export default function NotFoundPage(){
    return(
        <div className="container py-5 text-center">
            <h1>Page not found</h1>
            <p className="text-muted">The page you're looking for doesn't exist.</p>
            <Link to="/">Back to home</Link>
        </div>
    )
}