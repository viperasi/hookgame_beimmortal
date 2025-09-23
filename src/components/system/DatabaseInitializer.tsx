import React, { useEffect, useState } from 'react';
import { databaseService } from '../../database/database';

export const DatabaseInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isInitialized, setIsInitialized] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const initDatabase = async () => {
            try {
                const result = await databaseService.init();
                if (result.success) {
                    setIsInitialized(true);
                } else {
                    setError(result.error || '数据库初始化失败');
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : '数据库初始化失败');
            }
        };

        initDatabase();
    }, []);

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100">
                <div className="p-8 bg-white rounded-lg shadow-md">
                    <h2 className="text-2xl font-bold text-red-600 mb-4">错误</h2>
                    <p className="text-gray-700">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                        重试
                    </button>
                </div>
            </div>
        );
    }

    if (!isInitialized) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100">
                <div className="p-8 bg-white rounded-lg shadow-md">
                    <h2 className="text-2xl font-bold text-gray-700 mb-4">正在初始化数据库...</h2>
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                </div>
            </div>
        );
    }

    return <>{children}</>;
};