type Props = {
    title: string
    reqIds?: string
}

export default function ComingSoonPage({title, reqIds}: Props){
    return(
        <div className="containter py-5">
            <h1 className="h3">{title}</h1>
            <p className="text-muted">
                Not built yet{reqIds && <span> ({reqIds})</span>}.
            </p>
        </div>
    )
}