import {redirect} from 'next/navigation'
export default async function Archive({searchParams}){
 const {partie}=await searchParams
 const map={evaluations:'EVAL-D',approfondissements:'intro',cotis:'COT-01',matrix:'matrix',ateliers:'AT-01',profiles:'profiles',bulletins:'BP-01'}
 redirect(map[partie]?'/lecon/'+map[partie]:'/catalogue')
}
