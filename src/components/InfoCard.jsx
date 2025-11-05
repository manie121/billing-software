import React from 'react'
import { Paper } from '@mui/material'

export default function InfoCard({children, sx}) {
  return <Paper elevation={0} sx={{p:3, borderRadius:3, mb:4, ...sx}}>{children}</Paper>
}
