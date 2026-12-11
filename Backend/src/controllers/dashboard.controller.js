import { getDashboardStats } from "../services/employee.service.js"


const dashboardStatsController=async(req,res,next)=>{
    try{
        const stats = await getDashboardStats()

        res.status(200).json({
            success:true,
            data:stats
        })
    }catch(error){
        next(error)
    }
}

export {dashboardStatsController}