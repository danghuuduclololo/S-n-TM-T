import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; // Bổ sung Link
import { Store, MapPin, Wallet, Ticket, X, CheckCircle, AlertTriangle } from 'lucide-react';

// Dữ liệu giả lập ban đầu
const initialProfiles = [
    { id: 1, name: "Nguyễn Văn A", address: "123 ABC, Q1, HCM", phone: "0901234567" },
    { id: 2, name: "Trần Thị B", address: "456 XYZ, Q7, HCM", phone: "0987654321" }
];

const initialOrders = [
    { 
        id: 'ORDER1', shop: 'Shop 1', status: 'completed', total: 199000, 
        items: [{ name: "Quần Jean Nam Ống Rộng", variant: "Xám, size L", qty: 1, price: 199000, oldPrice: 199000, imgSrc: "https://placehold.co/80x80/2C3E50/FFFFFF?text=QUANJEAN" }] 
    },
    { 
        id: 'ORDER2', shop: 'Shop 2', status: 'completed', total: 118220, 
        items: [{ name: "Giày Sneaker Unisex viền gót vải tweed DG02", variant: "Trắng, size 37", qty: 1, price: 129000, oldPrice: 199000, imgSrc: "https://placehold.co/80x80/2C3E50/FFFFFF?text=SNEAKER" }] 
    },
    { 
        id: 'ORDER3', shop: 'Shop 3', status: 'completed', total: 49000, 
        items: [{ name: "Bếp Gốm Hồng Ngoại ZODAN G98 Đa Năng", variant: "Đen, 600W", qty: 1, price: 49000, oldPrice: 89000, imgSrc: "https://placehold.co/80x80/2C3E50/FFFFFF?text=BEPDIEN" }] 
    },
    { id: 'ORDER4', shop: 'Shop Tạm', status: 'pending', total: 100000, items: [{ name: "Sản phẩm chờ xác nhận", variant: "Đỏ, M", qty: 1, price: 100000, imgSrc: "https://placehold.co/80x80/FF0000/FFFFFF?text=PENDING" }] },
    { id: 'ORDER5', shop: 'Shop Hủy', status: 'cancelled', total: 50000, items: [{ name: "Sản phẩm đã hủy", variant: "Xanh, S", qty: 1, price: 50000, imgSrc: "https://placehold.co/80x80/0000FF/FFFFFF?text=CANCELLED" }] },
];

const formatCurrency = (number) => {
    if (number === undefined) return 'N/A';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(number).replace('₫', '').trim() + '₫';
};

// Component Modal tùy chỉnh thay thế alert/confirm
const CustomConfirmation = ({ message, type, onConfirm, onCancel }) => {
    if (!message) return null;

    const isConfirm = type === 'confirm';
    const icon = isConfirm ? <AlertTriangle className="w-6 h-6 text-yellow-500 mr-2" /> : <CheckCircle className="w-6 h-6 text-shopee-primary mr-2" />;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100]">
            <div className="bg-white p-6 rounded-lg shadow-2xl max-w-sm w-full relative">
                <div className="flex items-center mb-3">
                    {icon}
                    <h3 className="text-xl font-semibold text-gray-800">{isConfirm ? "Xác nhận" : "Thông báo"}</h3>
                </div>
                <p className="text-gray-700">{message}</p>
                <div className="mt-4 flex justify-end space-x-3">
                    {isConfirm && (
                        <button onClick={onCancel} className="bg-gray-300 text-gray-800 py-2 px-4 rounded hover:bg-gray-400 transition">
                            Hủy
                        </button>
                    )}
                    <button 
                        onClick={onConfirm} 
                        className={`py-2 px-4 rounded transition ${isConfirm ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-shopee-primary text-white hover:opacity-90'}`}
                    >
                        {isConfirm ? "Xác nhận xóa" : "Đóng"}
                    </button>
                </div>
            </div>
        </div>
    );
};


// --- Component Quản lý Hồ sơ (Địa chỉ) ---
const ProfileManagement = ({ setModal }) => {
    const [profiles, setProfiles] = useState(initialProfiles);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [formData, setFormData] = useState({ name: '', address: '', phone: '' });
    const [editingId, setEditingId] = useState(null);

    const showForm = (isEdit = false, profile = { name: '', address: '', phone: '' }) => {
        setFormData(profile);
        setEditingId(isEdit ? profile.id : null);
        setIsFormVisible(true);
    };

    const hideForm = () => {
        setIsFormVisible(false);
        setEditingId(null);
        setFormData({ name: '', address: '', phone: '' });
    };

    const handleSave = () => {
        if (!formData.name || !formData.address || !formData.phone) {
            setModal({ message: "Vui lòng điền đầy đủ thông tin!", type: 'alert' });
            return;
        }

        if (editingId !== null) {
            setProfiles(profiles.map(p => p.id === editingId ? { ...formData, id: editingId } : p));
            setModal({ message: "Cập nhật hồ sơ thành công.", type: 'alert' });
        } else {
            const newId = Math.max(...profiles.map(p => p.id), 0) + 1;
            setProfiles([...profiles, { ...formData, id: newId }]);
            setModal({ message: "Thêm hồ sơ mới thành công.", type: 'alert' });
        }
        hideForm();
    };

    const handleDelete = (id) => {
        setModal({
            message: "Bạn có chắc muốn xóa hồ sơ này?",
            type: 'confirm',
            onConfirm: () => {
                setProfiles(profiles.filter(p => p.id !== id));
                setModal(null); 
            },
            onCancel: () => setModal(null)
        });
    };

    const ProfileItem = ({ profile }) => (
        <div className="border rounded-lg p-4 shadow-sm flex flex-col gap-2 bg-white">
            <div className="flex justify-between items-center">
                <h3 className="font-semibold text-lg text-shopee-primary">Địa chỉ {profile.id === 1 ? '(Mặc định)' : ''}</h3>
                <div className='space-x-2'>
                    <button onClick={() => showForm(true, profile)} className="text-blue-600 hover:underline text-sm">Sửa</button>
                    {profile.id !== 1 && ( // Không cho xóa địa chỉ mặc định
                         <button onClick={() => handleDelete(profile.id)} className="text-red-500 hover:underline text-sm">Xóa</button>
                    )}
                </div>
            </div>
            <p><span className="font-medium">Tên:</span> {profile.name}</p>
            <p><span className="font-medium">Địa chỉ:</span> {profile.address}</p>
            <p><span className="font-medium">SĐT:</span> {profile.phone}</p>
        </div>
    );

    return (
        <div id="left-content-address" className="left-content bg-white p-6 rounded-lg shadow min-h-[400px]">
            <div className="space-y-4">
                {profiles.map(p => <ProfileItem key={p.id} profile={p} />)}
            </div>

            <button
                id="add-profile-btn"
                onClick={() => showForm(false)}
                className="shopee-primary text-white px-4 py-2 rounded-lg hover:opacity-90 mt-4 font-semibold"
            >
                + Thêm hồ sơ mới
            </button>

            {isFormVisible && (
                <div id="profile-form" className="mt-6 border p-4 rounded-lg shadow bg-gray-50">
                    <h3 id="form-title" className="font-semibold text-lg mb-3">{editingId ? "Sửa hồ sơ" : "Thêm hồ sơ mới"}</h3>
                    <div className="flex flex-col gap-3">
                        <input type="text" placeholder="Tên"
                            className="border rounded px-3 py-2 focus:ring-shopee-primary focus:border-shopee-primary outline-none"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                        <input type="text" placeholder="Địa chỉ"
                            className="border rounded px-3 py-2 focus:ring-shopee-primary focus:border-shopee-primary outline-none"
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        />
                        <input type="text" placeholder="Số điện thoại"
                            className="border rounded px-3 py-2 focus:ring-shopee-primary focus:border-shopee-primary outline-none"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                        <div className="flex gap-2 mt-2">
                            <button onClick={handleSave}
                                className="bg-shopee-primary text-white px-4 py-2 rounded hover:opacity-90 font-semibold">
                                Lưu
                            </button>
                            <button onClick={hideForm}
                                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500 font-semibold">
                                Hủy
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Component Đơn hàng của tôi ---
const OrderItemDetail = ({ orderId, item }) => (
    <div className="grid grid-cols-12 p-4 border-b items-center">
        <div className="col-span-8 flex items-center space-x-3">
            {/* Sử dụng Link đến route /product/:itemId */}
            <Link to={`/product/${orderId}`} className="flex items-center space-x-3 hover:text-shopee-primary transition">
                <img src={item.imgSrc} alt={item.name} className="w-16 h-16 object-cover rounded-md border" />
                <div className="text-sm">
                    <p className="text-gray-800 line-clamp-2">{item.name}</p>
                    <p className="text-xs text-gray-500 mt-1">Phân loại hàng: {item.variant}</p>
                    <p className="text-gray-800 line-clamp-2">x{item.qty}</p>
                </div>
            </Link>
        </div>
        
        <div className="col-span-4 flex justify-end items-center space-x-3">
            {item.oldPrice && (
                <div className="text-sm text-gray-500">
                    <del>{formatCurrency(item.oldPrice)}</del>
                </div>
            )}
            <div className="font-bold text-shopee-primary text-sm">
                {formatCurrency(item.price)}
            </div>
        </div>
    </div>
);

const OrderManagement = () => {
    const [activeOrderTab, setActiveOrderTab] = useState('all');

    const filteredOrders = activeOrderTab === 'all' 
        ? initialOrders 
        : initialOrders.filter(order => order.status === activeOrderTab);
        
    const getStatusText = (status) => {
        switch (status) {
            case 'pending': return 'CHỜ XÁC NHẬN';
            case 'waiting': return 'CHỜ LẤY HÀNG';
            case 'shipping': return 'ĐANG GIAO';
            case 'completed': return 'HOÀN THÀNH';
            case 'cancelled': return 'ĐÃ HỦY';
            default: return 'TẤT CẢ';
        }
    };
    
    // Thêm style cho tab active
    const activeTabStyle = 'text-shopee-primary border-b-2 border-shopee-primary bg-white';
    const inactiveTabStyle = 'hover:text-shopee-primary transition';

    return (
        <div id="left-content-orders" className="left-content bg-white rounded-lg shadow lg:col-span-12 space-y-4">
            
            {/* Thanh Tab Đơn hàng */}
            <div className="grid grid-cols-6 bg-gray-100 text-sm font-semibold text-gray-600 border-b border-gray-200 rounded-t-lg overflow-hidden">
                {['all', 'pending', 'waiting', 'shipping', 'completed', 'cancelled'].map(tab => (
                    <div 
                        key={tab}
                        className={`text-center cursor-pointer p-4 transition ${activeOrderTab === tab ? activeTabStyle : inactiveTabStyle}`}
                        onClick={() => setActiveOrderTab(tab)}
                    >
                        {getStatusText(tab)}
                    </div>
                ))}
            </div>

            {/* Nội dung Đơn hàng */}
            <div className="space-y-6 p-4">
                {filteredOrders.length > 0 ? (
                    filteredOrders.map(order => (
                        <div key={order.id} className="bg-white rounded-lg shadow-md overflow-hidden border">
                            {/* Tên Shop & Trạng thái */}
                            <div className="flex items-center p-4 border-b bg-gray-50">
                                <Store className="w-5 h-5 text-shopee-primary mr-2" />
                                <span className="font-semibold text-gray-800">{order.shop}</span>
                                <Link to="/chat">
                                    <button className="ml-4 border border-gray-300 text-gray-600 text-xs px-3 py-1 rounded-sm hover:bg-gray-200 transition">Chat ngay</button>
                                </Link>
                                <span className="ml-auto font-bold text-shopee-primary text-sm">{getStatusText(order.status)}</span>
                            </div>

                            {/* Danh sách Sản phẩm */}
                            {order.items.map((item, index) => (
                                <OrderItemDetail key={index} item={item} orderId={order.id + index} />
                            ))}

                            {/* Thành tiền */}
                            <div className="col-span-12 flex justify-end items-center p-4 bg-gray-50/50 border-t">
                                <span className="text-sm mr-2 text-gray-600">Thành tiền:</span>
                                <span className="font-bold text-shopee-primary text-2xl">{formatCurrency(order.total)}</span>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500 text-center">Không có đơn hàng nào trong mục {getStatusText(activeOrderTab)}.</p>
                )}
            </div>
        </div>
    );
};

// --- Component Tài khoản (Thông tin chung) ---
const ProfileDetails = () => (
    <div id="left-content-profile" className="left-content bg-white p-6 rounded-lg shadow min-h-[400px]">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Thông tin tài khoản</h2>
        <h3 className="text-lg font-medium mb-4 text-gray-600">Cấp độ thành viên: <span className="font-bold" style={{ color: '#B87333' }}>Đồng</span></h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Các trường input */}
            <div>
                <label className="text-sm text-gray-600">Họ và tên</label>
                <input type="text" className="w-full border px-3 py-2 rounded mt-1 focus:ring-shopee-primary focus:border-shopee-primary outline-none" defaultValue="Nguyễn Văn A" />
            </div>
            <div>
                <label className="text-sm text-gray-600">Email</label>
                <input type="email" className="w-full border px-3 py-2 rounded mt-1 bg-gray-100 text-gray-500" defaultValue="email@example.com" readOnly />
            </div>
            <div>
                <label className="text-sm text-gray-600">CCCD</label>
                <input type="text" className="w-full border px-3 py-2 rounded mt-1 bg-gray-100 text-gray-500" defaultValue="123456789012" readOnly />
            </div>
            <div>
                <label className="text-sm text-gray-600">Số điện thoại</label>
                <input type="text" className="w-full border px-3 py-2 rounded mt-1 bg-gray-100 text-gray-500" defaultValue="0123456789" readOnly />
            </div>
            <div>
                <label className="text-sm text-gray-600">Giới tính</label>
                <select className="w-full border px-3 py-2 rounded mt-1 focus:ring-shopee-primary focus:border-shopee-primary outline-none">
                    <option defaultValue>Nam</option>
                    <option>Nữ</option>
                    <option>Khác</option>
                </select>
            </div>
            <div>
                <label className="text-sm text-gray-600">Ngày sinh</label>
                <input type="date" className="w-full border px-3 py-2 rounded mt-1 focus:ring-shopee-primary focus:border-shopee-primary outline-none" defaultValue="2000-01-01" />
            </div>
        </div>

        <button className="bg-shopee-primary text-white px-6 py-2 rounded mt-5 hover:opacity-90 transition font-semibold">
            Lưu thay đổi
        </button>
    </div>
);

// --- Component Ngân hàng ---
const BankManagement = () => (
    <div id="left-content-bank" className="left-content bg-white p-6 rounded-lg shadow min-h-[400px]">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Tài khoản ngân hàng</h2>

        {/* Danh sách tài khoản hiện có */}
        <div className="border border-green-500 bg-green-50 rounded p-4 mb-6">
            <div className="flex items-center justify-between">
                <div>
                    <p className="font-semibold text-green-700">Vietcombank</p>
                    <p className="text-gray-600 text-sm">Số tài khoản: 0123 456 789</p>
                    <p className="text-gray-600 text-sm">Tên chủ tài khoản: Nguyễn Văn A</p>
                </div>
                <button className="text-sm text-red-500 hover:underline">Xóa</button>
            </div>
        </div>
        
        <h3 className="font-semibold text-gray-700 mb-3 border-t pt-4">Liên kết ngân hàng mới</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="text-sm text-gray-600">Ngân hàng</label>
                <select className="w-full border px-3 py-2 rounded mt-1 focus:ring-shopee-primary focus:border-shopee-primary outline-none">
                    <option>Vietcombank</option>
                    <option>Techcombank</option>
                    <option>MB Bank</option>
                    <option>ACB</option>
                    <option>VPBank</option>
                </select>
            </div>
            <div>
                <label className="text-sm text-gray-600">Số tài khoản</label>
                <input type="text" className="w-full border px-3 py-2 rounded mt-1 focus:ring-shopee-primary focus:border-shopee-primary outline-none" />
            </div>
            <div className='md:col-span-2'>
                <label className="text-sm text-gray-600">Tên chủ tài khoản</label>
                <input type="text" className="w-full border px-3 py-2 rounded mt-1 focus:ring-shopee-primary focus:border-shopee-primary outline-none" />
            </div>
        </div>

        <button className="bg-shopee-primary text-white px-6 py-2 rounded mt-5 hover:opacity-90 transition font-semibold">
            <CreditCard className='w-5 h-5 mr-2 inline' /> Liên kết tài khoản
        </button>
    </div>
);

// --- Component Voucher ---
const VoucherManagement = () => (
    <div id="left-content-voucher" className="left-content bg-white p-6 rounded-lg shadow min-h-[400px]">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Voucher của tôi</h2>
        <div className="flex flex-col items-center justify-center p-10 text-gray-500">
            <Ticket className='w-12 h-12 mb-3 text-gray-300' />
            <p>Bạn chưa có voucher nào.</p>
        </div>
    </div>
);

// --- Component Tổng Hợp (App) ---
const Profile = () => {
    const [activeTab, setActiveTab] = useState('orders'); // Mặc định hiển thị tab Đơn hàng
    const [modal, setModal] = useState(null); // State cho modal

    const renderContent = () => {
        switch (activeTab) {
            case 'profile': return <ProfileDetails />;
            case 'address': return <ProfileManagement setModal={setModal} />; // Truyền setModal
            case 'bank': return <BankManagement />;
            case 'voucher': return <VoucherManagement />;
            case 'orders': return <OrderManagement />;
            default: return <OrderManagement />;
        }
    };
    
    // Loai bỏ useEffect để tránh lỗi re-render không cần thiết
    // useEffect(() => { setActiveTab('orders'); }, []);

    return (
        <>
            {/* Hiển thị Modal/Alert nếu có */}
            {modal && (
                <CustomConfirmation 
                    message={modal.message}
                    type={modal.type}
                    onConfirm={modal.onConfirm || (() => setModal(null))}
                    onCancel={modal.onCancel}
                />
            )}

            {/* LOẠI BỎ DIV CHUNG VÀ HEADER/FOOTER VÌ ĐÃ CÓ LAYOUT.JSX XỬ LÝ */}
            <div className="container mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 bg-gray-50">
                {/* Cột trái: Menu tài khoản */}
                <div className="lg:col-span-3">
                    <div className="bg-white rounded-lg shadow p-6 space-y-4 sticky top-4">
                        <div className="flex items-center space-x-3 border-b pb-4">
                            <img src="https://placehold.co/60x60/EE4D2D/FFFFFF?text=A" className="w-12 h-12 rounded-full border-2 border-shopee-primary" alt="Ảnh đại diện" />
                            <div>
                                <p className="font-semibold text-gray-800">Nguyễn Văn A</p>
                                <p className="text-sm text-shopee-primary hover:underline cursor-pointer" onClick={() => setActiveTab('profile')}>Sửa hồ sơ</p>
                            </div>
                        </div>

                        <div className="space-y-3 text-sm">
                            {[
                                { key: 'orders', label: 'Đơn hàng của tôi', icon: Store },
                                { key: 'profile', label: 'Tài khoản', icon: Store },
                                { key: 'address', label: 'Địa chỉ nhận hàng', icon: MapPin },
                                { key: 'bank', label: 'Ngân hàng', icon: Wallet },
                                { key: 'voucher', label: 'Voucher', icon: Ticket },
                            ].map(({ key, label, icon: Icon }) => (
                                <p 
                                    key={key}
                                    className={`flex items-center py-2 px-3 rounded-md cursor-pointer transition 
                                        ${activeTab === key ? 'text-shopee-primary bg-red-50 font-semibold' : 'text-gray-600 hover:bg-gray-100'}`}
                                    onClick={() => setActiveTab(key)}
                                >
                                    <Icon className='w-4 h-4 mr-2' />
                                    {label}
                                </p>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Cột phải: Nội dung */}
                <div className="lg:col-span-9 space-y-4">
                    {renderContent()}
                </div>
            </div>
        </>
    );
};

export default Profile;