import React, { useState, useEffect } from 'react'
import { ArrowLeft, Heart, Share2, BookOpen, Clock, Eye, Tag, Star, ExternalLink, Check } from 'lucide-react'
import { useEncyclopediaStore } from '../store/encyclopediaStore'
import { EncyclopediaItem } from '../types/encyclopedia'

interface ItemDetailProps {
  item: EncyclopediaItem
  onBack?: () => void
  className?: string
}

const ItemDetail: React.FC<ItemDetailProps> = ({ item, onBack, className = '' }) => {
  const {
    favorites,
    addToFavorites,
    removeFromFavorites,
    incrementViewCount,
    getRecommendations
  } = useEncyclopediaStore()

  const [isFavorited, setIsFavorited] = useState(false)
  const [recommendations, setRecommendations] = useState<EncyclopediaItem[]>([])
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<'content' | 'related' | 'history'>('content')

  useEffect(() => {
    setIsFavorited(favorites.includes(item.id))
    // 增加浏览次数
    incrementViewCount(item.id)
    // 获取推荐内容
    const recs = getRecommendations(item.id, 6)
    setRecommendations(recs)
  }, [item.id, favorites, incrementViewCount, getRecommendations])

  // 处理收藏
  const handleFavoriteToggle = () => {
    if (isFavorited) {
      removeFromFavorites(item.id)
    } else {
      addToFavorites(item.id)
    }
    setIsFavorited(!isFavorited)
  }

  // 处理分享
  const handleShare = async () => {
    const shareText = `${item.title} - ${item.summary}`
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: item.title,
          text: shareText,
          url: window.location.href
        })
      } catch (error) {
        console.log('分享取消')
      }
    } else {
      // 复制到剪贴板
      try {
        await navigator.clipboard.writeText(shareText)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (error) {
        console.error('复制失败:', error)
      }
    }
  }

  // 格式化日期
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  // 渲染内容部分
  const renderContent = () => {
    switch (activeTab) {
      case 'content':
        return (
          <div className="prose max-w-none">
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">概述</h3>
              <p className="text-gray-700 leading-relaxed">{item.summary}</p>
            </div>
            
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">详细内容</h3>
              <div className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {item.content}
              </div>
            </div>
            
            {item.references && item.references.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">参考资料</h3>
                <ul className="space-y-2">
                  {item.references.map((ref, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <ExternalLink className="w-4 h-4 mt-1 text-blue-500 flex-shrink-0" />
                      <a 
                        href={ref} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 underline break-all"
                      >
                        {ref}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )
      
      case 'related':
        return (
          <div>
            <h3 className="text-lg font-semibold mb-4">相关推荐</h3>
            {recommendations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendations.map((rec) => (
                  <div key={rec.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer">
                    <h4 className="font-medium text-gray-900 mb-2">{rec.title}</h4>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">{rec.summary}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center space-x-3">
                        <span className="flex items-center">
                          <Eye className="w-3 h-3 mr-1" />
                          {rec.viewCount}
                        </span>
                        <span className="flex items-center">
                          <Star className="w-3 h-3 mr-1" />
                          {rec.rating.toFixed(1)}
                        </span>
                      </div>
                      <span>{formatDate(rec.updatedAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500">暂无相关推荐</p>
              </div>
            )}
          </div>
        )
      
      case 'history':
        return (
          <div>
            <h3 className="text-lg font-semibold mb-4">版本历史</h3>
            <div className="space-y-4">
              <div className="border-l-2 border-blue-500 pl-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">当前版本</span>
                  <span className="text-sm text-gray-500">{formatDate(item.updatedAt)}</span>
                </div>
                <p className="text-sm text-gray-600">最新更新的内容版本</p>
              </div>
              
              <div className="border-l-2 border-gray-300 pl-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">创建版本</span>
                  <span className="text-sm text-gray-500">{formatDate(item.createdAt)}</span>
                </div>
                <p className="text-sm text-gray-600">条目初始创建版本</p>
              </div>
            </div>
          </div>
        )
      
      default:
        return null
    }
  }

  return (
    <div className={`item-detail bg-white rounded-lg shadow-lg ${className}`}>
      {/* 头部 */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between mb-4">
          <button
            onClick={onBack}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            返回
          </button>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleFavoriteToggle}
              className={`p-2 rounded-full transition-colors ${
                isFavorited 
                  ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
            </button>
            
            <button
              onClick={handleShare}
              className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
            >
              {copied ? <Check className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
            </button>
          </div>
        </div>
        
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{item.title}</h1>
          
          {/* 元信息 */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
            <span className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              更新于 {formatDate(item.updatedAt)}
            </span>
            <span className="flex items-center">
              <Eye className="w-4 h-4 mr-1" />
              {item.viewCount} 次浏览
            </span>
            <span className="flex items-center">
              <Star className="w-4 h-4 mr-1" />
              {item.rating.toFixed(1)} 评分
            </span>
          </div>
          
          {/* 标签 */}
          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <span key={tag} className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                  <Tag className="w-3 h-3 mr-1" />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
        
        {/* 标签页导航 */}
        <div className="flex space-x-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('content')}
            className={`pb-2 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'content'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            内容详情
          </button>
          <button
            onClick={() => setActiveTab('related')}
            className={`pb-2 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'related'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            相关推荐
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`pb-2 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'history'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            版本历史
          </button>
        </div>
      </div>
      
      {/* 内容区域 */}
      <div className="p-6">
        {renderContent()}
      </div>
    </div>
  )
}

export default ItemDetail