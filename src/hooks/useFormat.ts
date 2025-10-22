const useFormat = () => {

  const formatNumber = (value: number): string => {
    if (value >= 1000000) {
      const millions = Math.floor(value / 1000000)
      const thousands = Math.floor((value % 1000000) / 1000)
      const hundreds = value % 1000
      
      if (thousands === 0 && hundreds === 0) {
        return `${millions}'000.000`
      } else if (hundreds === 0) {
        return `${millions}'${thousands.toString().padStart(3, '0')}.000`
      } else {
        return `${millions}'${thousands.toString().padStart(3, '0')}.${hundreds.toString().padStart(3, '0')}`
      }
    } else if (value >= 1000) {
      const thousands = Math.floor(value / 1000)
      const hundreds = value % 1000
      
      if (hundreds === 0) {
        return `${thousands}.000`
      } else {
        return `${thousands}.${hundreds.toString().padStart(3, '0')}`
      }
    }
    return value.toString()
  }

  return {
    formatNumber
  }
}

export default useFormat