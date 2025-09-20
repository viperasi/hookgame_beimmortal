import React, { useState, useRef } from 'react';
import { Share2, Copy, Download, Twitter, MessageCircle, Users, Trophy, Star, Award, CheckCircle, X, Camera, Palette, Type, Image as ImageIcon } from 'lucide-react';
import { useAchievementStore } from '../../store/achievementStore';
import { Achievement, AchievementRarity } from '../../types/achievement';

interface ShareCardProps {
  achievement: Achievement;
  playerName?: string;
  customMessage?: string;
  theme?: 'default' | 'dark' | 'golden' | 'purple';
}

const ShareCard: React.FC<ShareCardProps> = ({ 
  achievement, 
  playerName = '修仙者', 
  customMessage,
  theme = 'default'
}) => {
  const getRarityColor = (rarity: AchievementRarity) => {
    switch (rarity) {
      case 'legendary': return 'from-yellow-400 via-orange-400 to-red-400';
      case 'epic': return 'from-purple-400 via-pink-400 to-purple-600';
      case 'rare': return 'from-blue-400 via-cyan-400 to-blue-600';
      case 'common': return 'from-gray-400 via-gray-500 to-gray-600';
      default: return 'from-gray-400 via-gray-500 to-gray-600';
    }
  };

  const getThemeStyles = (theme: string) => {
    switch (theme) {
      case 'dark':
        return 'bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white';
      case 'golden':
        return 'bg-gradient-to-br from-yellow-100 via-yellow-200 to-yellow-300 text-gray-900';
      case 'purple':
        return 'bg-gradient-to-br from-purple-100 via-purple-200 to-purple-300 text-gray-900';
      default:
        return 'bg-gradient-to-br from-blue-50 via-white to-blue-100 text-gray-900';
    }
  };

  const getRarityIcon = (rarity: AchievementRarity) => {
    switch (rarity) {
      case 'legendary': return <Trophy className="w-8 h-8" />;
      case 'epic': return <Award className="w-8 h-8" />;
      case 'rare': return <Star className="w-8 h-8" />;
      default: return <Trophy className="w-8 h-8" />;
    }
  };

  return (
    <div className={`w-96 h-64 p-6 rounded-2xl shadow-2xl ${getThemeStyles(theme)} relative overflow-hidden`}>
      {/* 背景装饰 */}
      <div className="absolute inset-0 opacity-10">
        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${getRarityColor(achievement.rarity)} rounded-full transform translate-x-16 -translate-y-16`} />
        <div className={`absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-br ${getRarityColor(achievement.rarity)} rounded-full transform -translate-x-12 translate-y-12`} />
      </div>

      {/* 内容 */}
      <div className="relative z-10 h-full flex flex-col">
        {/* 头部 */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg bg-gradient-to-br ${getRarityColor(achievement.rarity)}`}>
              {getRarityIcon(achievement.rarity)}
            </div>
            <div>
              <div className="text-sm opacity-80">成就解锁</div>
              <div className="font-bold">{playerName}</div>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${getRarityColor(achievement.rarity)} text-white`}>
            {achievement.rarity === 'legendary' ? '传说' :
             achievement.rarity === 'epic' ? '史诗' :
             achievement.rarity === 'rare' ? '稀有' : '普通'}
          </div>
        </div>

        {/* 成就信息 */}
        <div className="flex-1">
          <h3 className="text-xl font-bold mb-2">{achievement.title}</h3>
          <p className="text-sm opacity-80 mb-3">{achievement.description}</p>
          
          {customMessage && (
            <div className="bg-black/10 rounded-lg p-3 mb-3">
              <p className="text-sm italic">"{customMessage}"</p>
            </div>
          )}
        </div>

        {/* 底部信息 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4" />
              <span className="text-sm font-semibold">{achievement.points}</span>
            </div>
            <div className="text-xs opacity-60">
              {new Date().toLocaleDateString('zh-CN')}
            </div>
          </div>
          <div className="text-xs opacity-60">
            #修仙成就 #游戏
          </div>
        </div>
      </div>
    </div>
  );
};

interface SocialShareProps {
  achievement: Achievement;
  onClose?: () => void;
}

const SocialShare: React.FC<SocialShareProps> = ({ achievement, onClose }) => {
  const [customMessage, setCustomMessage] = useState('');
  const [playerName, setPlayerName] = useState('修仙者');
  const [selectedTheme, setSelectedTheme] = useState<'default' | 'dark' | 'golden' | 'purple'>('default');
  const [showCustomization, setShowCustomization] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareCardRef = useRef<HTMLDivElement>(null);

  const themes = [
    { id: 'default', name: '默认', preview: 'bg-gradient-to-br from-blue-50 to-blue-100' },
    { id: 'dark', name: '暗黑', preview: 'bg-gradient-to-br from-gray-900 to-black' },
    { id: 'golden', name: '金色', preview: 'bg-gradient-to-br from-yellow-100 to-yellow-300' },
    { id: 'purple', name: '紫色', preview: 'bg-gradient-to-br from-purple-100 to-purple-300' }
  ] as const;

  const handleCopyLink = async () => {
    const shareText = `我在修仙游戏中解锁了成就「${achievement.title}」！${customMessage ? ` ${customMessage}` : ''} #修仙成就 #游戏`;
    
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  const handleDownloadImage = async () => {
    if (!shareCardRef.current) return;

    try {
      // 这里应该使用 html2canvas 或类似库来生成图片
      // 由于这是示例代码，我们只是模拟下载功能
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.width = 384;
        canvas.height = 256;
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ffffff';
        ctx.font = '20px Arial';
        ctx.fillText(achievement.title, 20, 50);
        ctx.font = '14px Arial';
        ctx.fillText(achievement.description, 20, 80);
        
        const link = document.createElement('a');
        link.download = `achievement-${achievement.id}.png`;
        link.href = canvas.toDataURL();
        link.click();
      }
    } catch (err) {
      console.error('下载失败:', err);
    }
  };

  const handleShareToSocial = (platform: string) => {
    const shareText = `我在修仙游戏中解锁了成就「${achievement.title}」！${customMessage ? ` ${customMessage}` : ''}`;
    const hashtags = '修仙成就,游戏';
    
    let shareUrl = '';
    
    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&hashtags=${encodeURIComponent(hashtags)}`;
        break;
      case 'weibo':
        shareUrl = `https://service.weibo.com/share/share.php?title=${encodeURIComponent(shareText)}`;
        break;
      case 'qq':
        shareUrl = `https://connect.qq.com/widget/shareqq/index.html?title=${encodeURIComponent(shareText)}`;
        break;
    }
    
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Share2 className="w-6 h-6" />
            分享成就
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* 预览区域 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white mb-4">预览</h3>
              <div className="flex justify-center" ref={shareCardRef}>
                <ShareCard
                  achievement={achievement}
                  playerName={playerName}
                  customMessage={customMessage}
                  theme={selectedTheme}
                />
              </div>
            </div>

            {/* 自定义选项 */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">自定义</h3>
                <button
                  onClick={() => setShowCustomization(!showCustomization)}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
                >
                  <Palette className="w-4 h-4" />
                  {showCustomization ? '隐藏选项' : '显示选项'}
                </button>
              </div>

              {showCustomization && (
                <div className="space-y-4">
                  {/* 玩家名称 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      玩家名称
                    </label>
                    <input
                      type="text"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-400"
                      placeholder="输入玩家名称"
                    />
                  </div>

                  {/* 自定义消息 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      自定义消息
                    </label>
                    <textarea
                      value={customMessage}
                      onChange={(e) => setCustomMessage(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-400 resize-none"
                      rows={3}
                      placeholder="添加你的感想或评论..."
                      maxLength={100}
                    />
                    <div className="text-xs text-gray-400 mt-1">
                      {customMessage.length}/100
                    </div>
                  </div>

                  {/* 主题选择 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      主题风格
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {themes.map((theme) => (
                        <button
                          key={theme.id}
                          onClick={() => setSelectedTheme(theme.id)}
                          className={`p-3 rounded-lg border-2 transition-all ${
                            selectedTheme === theme.id
                              ? 'border-blue-400 bg-blue-500/20'
                              : 'border-gray-600 bg-gray-700 hover:border-gray-500'
                          }`}
                        >
                          <div className={`w-full h-8 rounded mb-2 ${theme.preview}`} />
                          <div className="text-sm text-white">{theme.name}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 分享选项 */}
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-white">分享到</h4>
                
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleCopyLink}
                    className="flex items-center gap-2 px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                  >
                    {copied ? <CheckCircle className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5 text-gray-400" />}
                    <span className="text-white text-sm">{copied ? '已复制' : '复制文本'}</span>
                  </button>
                  
                  <button
                    onClick={handleDownloadImage}
                    className="flex items-center gap-2 px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                  >
                    <Download className="w-5 h-5 text-gray-400" />
                    <span className="text-white text-sm">下载图片</span>
                  </button>
                  
                  <button
                    onClick={() => handleShareToSocial('twitter')}
                    className="flex items-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    <Twitter className="w-5 h-5 text-white" />
                    <span className="text-white text-sm">Twitter</span>
                  </button>
                  
                  <button
                    onClick={() => handleShareToSocial('weibo')}
                    className="flex items-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                  >
                    <MessageCircle className="w-5 h-5 text-white" />
                    <span className="text-white text-sm">微博</span>
                  </button>
                  
                  <button
                    onClick={() => handleShareToSocial('qq')}
                    className="flex items-center gap-2 px-4 py-3 bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors col-span-2"
                  >
                    <Users className="w-5 h-5 text-white" />
                    <span className="text-white text-sm">QQ空间</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialShare;