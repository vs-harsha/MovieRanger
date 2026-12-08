import { Download, Check } from 'lucide-react'

const FormatButton = ({ format, isSelected, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`relative group p-4 rounded-xl border transition duration-300 text-left ${
        isSelected
          ? 'border-blue-400 bg-blue-100'
          : 'border-gray-300 hover:border-gray-400 bg-gray-100 hover:bg-gray-200'
      }`}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className={`font-semibold text-sm ${isSelected ? 'text-blue-900' : 'text-gray-700'}`}>
            {format.quality}
          </span>
          {isSelected && (
            <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
              <Check size={12} className="text-white" strokeWidth={3} />
            </div>
          )}
        </div>
        <p className={`text-xs font-medium ${isSelected ? 'text-blue-800' : 'text-gray-600'}`}>
          {format.name}
        </p>
        <p className={`text-xs ${isSelected ? 'text-blue-700' : 'text-gray-500'}`}>
          {format.type}
        </p>
      </div>

      {isSelected && (
        <div className="absolute -top-2 -right-2 bg-blue-600 rounded-full p-1.5 text-white">
          <Download size={12} />
        </div>
      )}
    </button>
  )
}

export default FormatButton
