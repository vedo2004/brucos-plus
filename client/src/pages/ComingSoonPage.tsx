import PageHeader from "../components/PageHeader" 

type Props = {
    title: string
    reqIds?: string
}

export default function ComingSoonPage({title, reqIds}: Props){
    return(
        <div className="containter py-5">
            <PageHeader title={title} subtitle={`Not built yet${reqIds ? ` (${reqIds})` : ''}`} />
        </div>
    )
}