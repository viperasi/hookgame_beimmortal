import React from 'react'
import { useGameStore } from '../../store/gameStore'

export const SectInterface: React.FC = () => {
  const { player, sects, joinSect, leaveSect } = useGameStore()

  const currentSect = sects.find(sect => sect.id === player.currentSect)

  return (
    <section className="bg-gray-800 p-4 rounded-lg">
      <h2 className="text-xl mb-4">门派</h2>
      {currentSect ? (
        <div className="space-y-4">
          <div className="bg-gray-700 p-3 rounded">
            <h3 className="text-lg font-bold">{currentSect.name}</h3>
            <p className="text-sm text-gray-300">{currentSect.description}</p>
            <div className="mt-2">
              <p>门派等级: {currentSect.level}</p>
              <p>门派修为: {currentSect.cultivation}</p>
              <p>弟子数量: {currentSect.disciples}/{currentSect.maxDisciples}</p>
            </div>
            <div className="mt-2">
              <h4 className="font-semibold">门派功法:</h4>
              <ul className="list-disc list-inside text-sm">
                {currentSect.techniques.map((technique, index) => (
                  <li key={index}>{technique}</li>
                ))}
              </ul>
            </div>
          </div>
          <button
            onClick={leaveSect}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
          >
            退出门派
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-gray-300">选择一个门派加入:</p>
          <div className="grid grid-cols-1 gap-4">
            {sects.map(sect => (
              <div key={sect.id} className="bg-gray-700 p-3 rounded">
                <h3 className="text-lg font-bold">{sect.name}</h3>
                <p className="text-sm text-gray-300">{sect.description}</p>
                <div className="mt-2">
                  <p>入门要求:</p>
                  <p className="text-sm">等级: {sect.requirements.level}</p>
                  <p className="text-sm">修为: {sect.requirements.cultivation}</p>
                </div>
                <div className="mt-2">
                  <p>门派加成:</p>
                  <p className="text-sm">修炼速度: +{(sect.benefits.cultivationSpeed - 1) * 100}%</p>
                  <p className="text-sm">资源获取: +{(sect.benefits.resourceGain - 1) * 100}%</p>
                  <p className="text-sm">经验获取: +{(sect.benefits.experienceGain - 1) * 100}%</p>
                </div>
                <button
                  onClick={() => joinSect(sect.id)}
                  disabled={player.level < sect.requirements.level || 
                           player.cultivation < sect.requirements.cultivation}
                  className={`w-full mt-2 py-2 px-4 rounded font-bold ${
                    player.level >= sect.requirements.level && 
                    player.cultivation >= sect.requirements.cultivation
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  加入门派
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}