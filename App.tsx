
import React, { useState, useMemo } from 'react';
import { Product, FilterState, StatusType } from './types';
import { MultiSelect } from './components/MultiSelect';
import { ImageEditModal } from './components/ImageEditModal';
import { AssistantSidebar } from './components/AssistantSidebar';

// Mock Data
const MOCK_CATEGORIES = ['电子产品', '家具', '服装', '配饰', '美妆', '居家办公'];
const MOCK_STATUSES: StatusType[] = ['有货', '库存紧缺', '无货'];

const INITIAL_PRODUCTS: Product[] = Array.from({ length: 45 }).map((_, i) => ({
  id: `PROD-${1000 + i}`,
  name: `${MOCK_CATEGORIES[i % MOCK_CATEGORIES.length]}单品 ${i + 1}`,
  sku: `SKU-${8800 + i}`,
  category: MOCK_CATEGORIES[i % MOCK_CATEGORIES.length],
  status: MOCK_STATUSES[i % 3],
  price: Math.floor(Math.random() * 500) + 20,
  stock: Math.floor(Math.random() * 100),
  image: `https://picsum.photos/seed/${i + 50}/200/200`,
  lastUpdated: '2023-11-20'
}));

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; collapsed: boolean }> = ({ icon, label, active, collapsed }) => (
  <button className={`flex items-center w-full gap-4 px-4 py-3 rounded-xl transition-all group ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
    <span className={`${active ? 'text-white' : 'group-hover:text-white'}`}>{icon}</span>
    {!collapsed && <span className="font-medium text-sm whitespace-nowrap overflow-hidden">{label}</span>}
  </button>
);

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    categories: [],
    statuses: [],
    minPrice: '',
    maxPrice: ''
  });

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Derived Data
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(filters.search.toLowerCase()) || 
                            p.sku.toLowerCase().includes(filters.search.toLowerCase());
      const matchesCategory = filters.categories.length === 0 || filters.categories.includes(p.category);
      const matchesStatus = filters.statuses.length === 0 || filters.statuses.includes(p.status);
      const matchesMinPrice = filters.minPrice === '' || p.price >= parseFloat(filters.minPrice);
      const matchesMaxPrice = filters.maxPrice === '' || p.price <= parseFloat(filters.maxPrice);
      
      return matchesSearch && matchesCategory && matchesStatus && matchesMinPrice && matchesMaxPrice;
    });
  }, [products, filters]);

  const totalPages = Math.ceil(filteredProducts.length / pageSize);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  const handleSaveImage = (newUrl: string) => {
    if (editingProduct) {
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, image: newUrl } : p));
      setEditingProduct(null);
    }
  };

  const getStatusColor = (status: StatusType) => {
    switch (status) {
      case '有货': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case '库存紧缺': return 'bg-amber-50 text-amber-700 border-amber-100';
      case '无货': return 'bg-rose-50 text-rose-700 border-rose-100';
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className={`bg-slate-900 h-screen transition-all duration-300 ease-in-out flex flex-col z-50 ${sidebarCollapsed ? 'w-20' : 'w-64'} shadow-2xl`}>
        <div className="p-6 flex items-center justify-between">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-bold">N</div>
              <span className="text-white font-bold text-lg tracking-tight">Nexus ERP</span>
            </div>
          )}
          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors ml-auto"
          >
            <svg className={`w-5 h-5 transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-2 mt-4 overflow-y-auto">
          <NavItem collapsed={sidebarCollapsed} label="工作台" icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>} />
          <NavItem collapsed={sidebarCollapsed} label="库存管理" active icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>} />
          <NavItem collapsed={sidebarCollapsed} label="订单查询" icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>} />
          <NavItem collapsed={sidebarCollapsed} label="统计分析" icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>} />
          <NavItem collapsed={sidebarCollapsed} label="系统设置" icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>} />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3">
             <img src="https://picsum.photos/seed/admin/40/40" className="w-10 h-10 rounded-full border-2 border-slate-700 shadow-sm" alt="管理员" />
             {!sidebarCollapsed && (
               <div className="flex-1 min-w-0">
                 <p className="text-sm font-semibold text-white truncate">超级管理员</p>
                 <p className="text-xs text-slate-500 truncate">admin@nexus.com</p>
               </div>
             )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 px-8 py-4 flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-slate-900 leading-tight">产品目录</h1>
            <nav className="flex items-center gap-2 text-xs text-slate-400 font-medium">
              <span>Nexus</span>
              <span>/</span>
              <span className="text-indigo-600">库存管理</span>
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2 mr-4">
              {[1,2,3].map(i => (
                <img key={i} src={`https://picsum.photos/seed/${i+10}/32/32`} className="w-8 h-8 rounded-full border-2 border-white ring-1 ring-slate-100" />
              ))}
            </div>
            <button className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all font-semibold text-sm shadow-xl shadow-indigo-100 active:scale-95">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              新增产品
            </button>
          </div>
        </header>

        <main className="p-8 max-w-[1600px] mx-auto w-full space-y-8">
          {/* Aligned Filters Panel */}
          <section className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/40 overflow-visible p-1">
            <div className="bg-slate-50/50 p-6 rounded-t-[22px] border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                </div>
                <h2 className="font-bold text-slate-800">高级筛选</h2>
              </div>
              <button 
                onClick={() => setFilters({ search: '', categories: [], statuses: [], minPrice: '', maxPrice: '' })}
                className="text-xs font-bold text-indigo-600 uppercase tracking-wider hover:text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-all"
              >
                重置筛选
              </button>
            </div>
            
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-4 flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">关键词查询</label>
                <div className="relative group">
                  <input 
                    type="text"
                    placeholder="搜索名称、SKU 或 标签..."
                    value={filters.search}
                    onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white focus:outline-none transition-all pl-11 group-hover:border-slate-300"
                  />
                  <svg className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>

              <div className="lg:col-span-3">
                <MultiSelect 
                  label="分类选择" 
                  options={MOCK_CATEGORIES} 
                  selected={filters.categories}
                  onChange={(sel) => setFilters(f => ({ ...f, categories: sel }))}
                  placeholder="所有分类"
                />
              </div>

              <div className="lg:col-span-2">
                <MultiSelect 
                  label="库存状态" 
                  options={MOCK_STATUSES} 
                  selected={filters.statuses as string[]}
                  onChange={(sel) => setFilters(f => ({ ...f, statuses: sel as StatusType[] }))}
                  placeholder="不限状态"
                />
              </div>

              <div className="lg:col-span-3 flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">价格区间</label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 relative group">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">¥</span>
                    <input 
                      type="number"
                      placeholder="最低"
                      value={filters.minPrice}
                      onChange={(e) => setFilters(f => ({ ...f, minPrice: e.target.value }))}
                      className="w-full pl-7 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white focus:outline-none transition-all group-hover:border-slate-300"
                    />
                  </div>
                  <span className="text-slate-300 font-bold">-</span>
                  <div className="flex-1 relative group">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">¥</span>
                    <input 
                      type="number"
                      placeholder="最高"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters(f => ({ ...f, maxPrice: e.target.value }))}
                      className="w-full pl-7 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white focus:outline-none transition-all group-hover:border-slate-300"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Product Data Table */}
          <section className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-8 py-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest w-24">物品</th>
                    <th className="px-8 py-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">基础信息</th>
                    <th className="px-8 py-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">分类</th>
                    <th className="px-8 py-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">价格</th>
                    <th className="px-8 py-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">库存量</th>
                    <th className="px-8 py-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">当前状态</th>
                    <th className="px-8 py-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-right">管理操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-indigo-50/20 transition-all group">
                      <td className="px-8 py-5">
                        <div className="relative w-14 h-14 bg-slate-50 rounded-2xl overflow-hidden border border-slate-200 group-hover:border-indigo-300 transition-all shadow-sm">
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                          <button 
                            onClick={() => setEditingProduct(p)}
                            className="absolute inset-0 bg-indigo-600/60 text-white opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center text-[9px] font-black uppercase tracking-tighter backdrop-blur-[2px]"
                          >
                            AI 增强
                          </button>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{p.name}</div>
                        <div className="text-xs text-slate-400 font-mono mt-1 tracking-tighter">{p.sku}</div>
                      </td>
                      <td className="px-8 py-5">
                        <span className="text-[11px] px-2.5 py-1 bg-slate-100 rounded-lg text-slate-600 font-bold border border-slate-200 uppercase tracking-tight">{p.category}</span>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900">¥{p.price.toFixed(2)}</span>
                          <span className="text-[10px] text-slate-400">含税零售价</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden max-w-[60px]">
                            <div className={`h-full rounded-full ${p.stock < 15 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(p.stock, 100)}%` }}></div>
                          </div>
                          <span className={`text-xs font-bold ${p.stock < 15 ? 'text-rose-600' : 'text-slate-600'}`}>{p.stock} 件</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm ${getStatusColor(p.status)}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <div className="flex justify-end gap-2">
                          <button className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-100 hover:shadow-md active:scale-90">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          </button>
                          <button className="p-2 text-slate-300 hover:text-rose-600 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-100 hover:shadow-md active:scale-90">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-8 py-6 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  当前显示 
                  <span className="text-slate-900 mx-1">{Math.min(filteredProducts.length, (currentPage - 1) * pageSize + 1)}-{Math.min(filteredProducts.length, currentPage * pageSize)}</span>
                  / 共计 
                  <span className="text-slate-900 mx-1">{filteredProducts.length}</span> 
                  个物品
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-all shadow-sm active:scale-95"
                >
                  上一页
                </button>
                <div className="flex items-center gap-1 px-2">
                  {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-9 h-9 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-90 ${currentPage === i + 1 ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-white border border-slate-200 text-slate-500 hover:border-indigo-300'}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  {totalPages > 5 && <span className="text-slate-300 font-bold px-1">...</span>}
                </div>
                <button 
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-all shadow-sm active:scale-95"
                >
                  下一页
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* AI Modals and Sidebar */}
      <ImageEditModal 
        isOpen={!!editingProduct}
        onClose={() => setEditingProduct(null)}
        imageUrl={editingProduct?.image || ''}
        onSave={handleSaveImage}
      />

      <AssistantSidebar />
    </div>
  );
};

export default App;
