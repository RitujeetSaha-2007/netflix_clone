"use client";

import { useState } from "react";
import type { UserProfile } from "@/types/profile";
import { AVATAR_GRADIENTS } from "@/lib/profile-store";
import styles from "./ProfileGate.module.css";

interface ProfileGateProps {
  profiles: UserProfile[];
  onSelectProfile: (profile: UserProfile) => void;
  onAddProfile: (name: string, avatarGradient: string, isKids: boolean) => void;
  onDeleteProfile: (profileId: string) => void;
}

export default function ProfileGate({
  profiles,
  onSelectProfile,
  onAddProfile,
  onDeleteProfile,
}: ProfileGateProps) {
  const [managing, setManaging] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [selectedGradient, setSelectedGradient] = useState(AVATAR_GRADIENTS[0]);
  const [isKids, setIsKids] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddProfile(trimmed, selectedGradient, isKids);
    setNewName("");
    setIsKids(false);
    setAdding(false);
  };

  return (
    <div className={styles.screen}>
      <header className={styles.topBar}>
        <span className={styles.logo}>STREAMFLIX</span>
      </header>

      <main className={styles.center}>
        {adding ? (
          <form className={styles.addForm} onSubmit={handleCreate}>
            <h1 className={styles.heading}>Add Profile</h1>
            <p className={styles.subtext}>
              Add a profile for another person watching StreamFlix.
            </p>

            <div className={styles.formRow}>
              <div
                className={styles.previewAvatar}
                style={{ background: selectedGradient }}
              >
                {(newName.trim()[0] || "N").toUpperCase()}
              </div>

              <div className={styles.inputs}>
                <input
                  id="new-profile-name"
                  type="text"
                  maxLength={18}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Profile name"
                  className={styles.textInput}
                  autoFocus
                  required
                />

                <div className={styles.swatches} role="radiogroup" aria-label="Avatar color">
                  {AVATAR_GRADIENTS.map((grad, idx) => (
                    <button
                      key={grad}
                      type="button"
                      className={`${styles.swatch} ${
                        selectedGradient === grad ? styles.swatchActive : ""
                      }`}
                      style={{ background: grad }}
                      onClick={() => setSelectedGradient(grad)}
                      aria-label={`Color option ${idx + 1}`}
                    />
                  ))}
                </div>

                <label className={styles.kidsToggle}>
                  <input
                    type="checkbox"
                    checked={isKids}
                    onChange={(e) => setIsKids(e.target.checked)}
                  />
                  <span>Kids profile (family-friendly catalog)</span>
                </label>
              </div>
            </div>

            <div className={styles.formActions}>
              <button type="submit" className="btn btn-primary">
                Save Profile
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setAdding(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className={styles.selector}>
            <h1 className={styles.heading}>
              {managing ? "Manage Profiles" : "Who's watching?"}
            </h1>

            <div className={styles.grid}>
              {profiles.map((profile) => (
                <div key={profile.id} className={styles.profileItem}>
                  <button
                    id={`profile-card-${profile.id}`}
                    type="button"
                    className={styles.profileBtn}
                    onClick={() => {
                      if (!managing) onSelectProfile(profile);
                    }}
                  >
                    <div
                      className={styles.avatarBox}
                      style={{ background: profile.avatarGradient }}
                    >
                      <span className={styles.initial}>
                        {profile.name[0]?.toUpperCase() || "U"}
                      </span>
                      {profile.isKids && (
                        <span className={styles.kidsBadge}>KIDS</span>
                      )}
                    </div>
                    <span className={styles.profileName}>{profile.name}</span>
                  </button>

                  {managing && profiles.length > 1 && (
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => onDeleteProfile(profile.id)}
                      aria-label={`Delete ${profile.name}`}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}

              {profiles.length < 5 && (
                <button
                  id="add-profile-btn"
                  type="button"
                  className={styles.addBtn}
                  onClick={() => {
                    setManaging(false);
                    setAdding(true);
                  }}
                >
                  <div className={styles.addCircle}>+</div>
                  <span className={styles.profileName}>Add Profile</span>
                </button>
              )}
            </div>

            <button
              id="manage-profiles-btn"
              type="button"
              className={styles.manageBtn}
              onClick={() => setManaging((prev) => !prev)}
            >
              {managing ? "Done" : "Manage Profiles"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
