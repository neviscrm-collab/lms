import React, { useEffect, useState } from 'react';
import { Folder, Upload, Plus, Trash2, Image, FileText, Video, Music } from 'lucide-react';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Modal } from '../../../components/ui/Modal';
import { db } from '../../../db';
import { nanoid, formatDate, formatFileSize } from '../../../utils/id';
import type { DriveFile, DriveFolder } from '../../../types';
import { useAppStore } from '../../../stores/appStore';

function FileIcon({ type }: { type: string }) {
  if (type.startsWith('image')) return <Image size={20} className="text-orange-500" />;
  if (type.startsWith('video')) return <Video size={20} className="text-purple-500" />;
  if (type.startsWith('audio')) return <Music size={20} className="text-emerald-500" />;
  return <FileText size={20} className="text-brand-blue" />;
}

export function DrivePage() {
  const { currentUser } = useAppStore();
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [folders, setFolders] = useState<DriveFolder[]>([]);
  const [folderId, setFolderId] = useState<string | undefined>(undefined);
  const [path, setPath] = useState<{ id: string | undefined; name: string }[]>([{ id: undefined, name: 'My Drive' }]);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [folderName, setFolderName] = useState('');

  const load = async (id: string | undefined) => {
    const [f, d] = await Promise.all([
      db.driveFiles.filter(f => f.folderId === id).toArray(),
      db.driveFolders.filter(f => f.parentId === id).toArray(),
    ]);
    setFiles(f); setFolders(d);
  };
  useEffect(() => { load(folderId); }, [folderId]);

  const openFolder = (folder: DriveFolder) => { setFolderId(folder.id); setPath(p => [...p, { id: folder.id, name: folder.name }]); };
  const navigateTo = (idx: number) => { const item = path[idx]; setFolderId(item.id); setPath(p => p.slice(0, idx+1)); };

  const upload = (e: React.ChangeEvent<HTMLInputElement>) => {
    Array.from(e.target.files || []).forEach(async file => {
      await db.driveFiles.add({ id: nanoid(), name: file.name, type: file.type, size: file.size, folderId, uploadedBy: currentUser?.id || 'admin', createdAt: new Date().toISOString() });
    });
    setTimeout(() => load(folderId), 200);
  };

  const createFolder = async () => {
    if (!folderName.trim()) return;
    await db.driveFolders.add({ id: nanoid(), name: folderName, parentId: folderId, createdAt: new Date().toISOString() });
    setShowNewFolder(false); setFolderName(''); load(folderId);
  };

  const totalSize = files.reduce((s, f) => s + f.size, 0);

  return (
    <div className="animate-fade-in">
      <PageHeader title="Drive" breadcrumb={['Non-Academics', 'Drive']}
        actions={<>
          <button className="btn-secondary" onClick={() => setShowNewFolder(true)}><Plus size={14} /> New Folder</button>
          <label className="btn-primary cursor-pointer"><Upload size={14} /> Upload <input type="file" multiple className="hidden" onChange={upload} /></label>
        </>}
      />

      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 mb-5 text-sm">
        {path.map((item, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="text-gray-300">/</span>}
            <button onClick={() => navigateTo(i)} className={`transition-colors ${i===path.length-1 ? 'font-semibold text-gray-800 cursor-default' : 'text-brand-blue hover:underline'}`}>
              {item.name}
            </button>
          </React.Fragment>
        ))}
        <span className="ml-auto text-xs text-gray-400">{formatFileSize(totalSize)} used</span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {folders.map(folder => (
          <div key={folder.id} className="card p-4 cursor-pointer hover:shadow-md transition-shadow group" onClick={() => openFolder(folder)}>
            <div className="flex justify-between items-start mb-2">
              <Folder size={32} className="text-amber-400" />
              <button onClick={e => { e.stopPropagation(); db.driveFolders.delete(folder.id); load(folderId); }}
                className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all p-0.5"><Trash2 size={12} /></button>
            </div>
            <p className="text-xs font-medium text-gray-800 truncate">{folder.name}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">{formatDate(folder.createdAt)}</p>
          </div>
        ))}
        {files.map(file => (
          <div key={file.id} className="card p-4 group hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <div className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center"><FileIcon type={file.type} /></div>
              <button onClick={() => { db.driveFiles.delete(file.id); load(folderId); }}
                className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all p-0.5"><Trash2 size={12} /></button>
            </div>
            <p className="text-xs font-medium text-gray-800 truncate">{file.name}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">{formatFileSize(file.size)}</p>
          </div>
        ))}
        {folders.length === 0 && files.length === 0 && (
          <div className="col-span-full flex flex-col items-center py-14 text-gray-300">
            <Folder size={44} className="mb-3" />
            <p className="text-sm text-gray-400">This folder is empty</p>
          </div>
        )}
      </div>

      {showNewFolder && (
        <Modal open title="New Folder" onClose={() => setShowNewFolder(false)}
          footer={<>
            <button className="btn-secondary" onClick={() => setShowNewFolder(false)}>Cancel</button>
            <button className="btn-primary" onClick={createFolder}>Create</button>
          </>}
        >
          <div><label className="label">Folder Name</label><input className="input" value={folderName} onChange={e => setFolderName(e.target.value)} placeholder="e.g. Class 10 Resources" autoFocus /></div>
        </Modal>
      )}
    </div>
  );
}
