import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuBan, LuPencil, LuTrash2 } from "react-icons/lu";
import { toast } from "react-hot-toast";

import { useUserAuth } from "../../hooks/useUserAuth";
import { UserContext } from "../../context/userContext";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import CharAvatar from "../../components/Cards/CharAvatar";
import SettingButton from "../../components/Profile/SettingButton";
import Modal from "../../components/Modal";
import ConfirmAlert from "../../components/ConfirmAlert";

const emptyProfileForm = {
  fullName: "",
  bio: "",
  gender: "",
  dob: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  country: "",
  zip: ""
};

function formatDateForInput(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toISOString().slice(0, 10);
}

function ProfileField({ label, type = "text", value }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </span>

      <input
        type={type}
        value={value || ""}
        readOnly
        className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-700 outline-none"
      />
    </label>
  );
}

const Profile = () => {
  useUserAuth();

  const [userProfile, setUserProfile] = useState(null);
  const [profileForm, setProfileForm] = useState(emptyProfileForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editProfile, setEditProfile] = useState(false);
  const [clearAllTransactions, setClearAllTransactions] = useState(false);
  const [deleteAccount, setDeleteAccount] = useState(false);

  const { clearUser } = useContext(UserContext);
  const navigate = useNavigate();

  const fetchUserProfile = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get(
        API_PATHS.AUTH.GET_USER_INFO
      );

      setUserProfile(response.data);
    } catch (error) {
      console.error("Error fetching user profile:", error);
      toast.error("Failed to fetch your profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const handleUpdateProfile = () => {
    if (!userProfile) {
      toast.error("Profile information is still loading.");
      return;
    }

    setProfileForm({
      fullName: userProfile.fullName || "",
      bio: userProfile.bio || "",
      gender: userProfile.gender || "",
      dob: formatDateForInput(userProfile.dob),
      phone: userProfile.phone || "",
      address: userProfile.address || "",
      city: userProfile.city || "",
      state: userProfile.state || "",
      country: userProfile.country || "",
      zip: userProfile.zip || ""
    });

    setEditProfile(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfileForm((currentForm) => ({
      ...currentForm,
      [name]: value
    }));
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);

      const response = await axiosInstance.put(
        API_PATHS.AUTH.UPDATE_PROFILE,
        profileForm
      );

      setUserProfile(response.data);
      setEditProfile(false);

      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error(
        error.response?.data?.message || "Could not update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleClearAllTransactions = async () => {
    try {
      const incomeResponse = await axiosInstance.delete(
        API_PATHS.INCOME.DELETE_ALL_INCOME
      );

      const expenseResponse = await axiosInstance.delete(
        API_PATHS.EXPENSE.DELETE_ALL_EXPENSE
      );

      if (
        [200, 204].includes(incomeResponse.status) &&
        [200, 204].includes(expenseResponse.status)
      ) {
        setClearAllTransactions(false);
        toast.success("All transactions cleared successfully!");
      }
    } catch (error) {
      console.error("Error clearing transactions:", error);
      toast.error("Failed to clear transactions.");
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const response = await axiosInstance.delete(
        API_PATHS.AUTH.DELETE_ACCOUNT
      );

      if ([200, 204].includes(response.status)) {
        localStorage.removeItem("token");
        clearUser();
        navigate("/login");
      }
    } catch (error) {
      console.error("Error deleting account:", error);
      toast.error("Failed to delete account.");
      setDeleteAccount(false);
    }
  };

  return (
    <DashboardLayout activeMenu="Profile">
      <div className="mx-auto my-5">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="card flex flex-col items-center">
            <div className="mb-5 flex w-full items-start justify-between">
              <div>
                <h2 className="mb-1 text-lg font-semibold">User Profile</h2>
                <p className="text-sm text-gray-500">
                  Let’s make it feel like you.
                </p>
              </div>

              <div className="flex gap-1.5">
                <SettingButton
                  tooltip="Update your profile"
                  icon={<LuPencil size={18} />}
                  onClick={handleUpdateProfile}
                />

                <SettingButton
                  tooltip="Clear all transactions"
                  icon={<LuTrash2 size={18} />}
                  onClick={() => setClearAllTransactions(true)}
                />

                <SettingButton
                  tooltip="Delete account"
                  icon={<LuBan size={18} />}
                  onClick={() => setDeleteAccount(true)}
                />
              </div>
            </div>

            {userProfile?.profileImageUrl ? (
              <img
                src={userProfile.profileImageUrl}
                alt={`${userProfile.fullName}'s profile`}
                className="h-40 w-40 rounded-full bg-slate-200 object-cover"
              />
            ) : (
              <CharAvatar
                fullName={userProfile?.fullName || "User"}
                width="w-40"
                height="h-40"
                style="text-6xl"
              />
            )}

            <div className="mt-6 w-full">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-gray-700">
                  Bio
                </span>

                <textarea
                  value={userProfile?.bio || ""}
                  readOnly
                  rows={6}
                  placeholder="No bio added yet."
                  className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-700 outline-none"
                />
              </label>
            </div>
          </section>

          <section className="card space-y-4">
            {loading ? (
              <p className="py-10 text-center text-sm text-gray-500">
                Loading profile...
              </p>
            ) : (
              <>
                <ProfileField
                  label="Full name"
                  value={userProfile?.fullName}
                />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <ProfileField
                    label="Gender"
                    value={userProfile?.gender}
                  />

                  <ProfileField
                    label="Date of birth"
                    type="date"
                    value={formatDateForInput(userProfile?.dob)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <ProfileField
                    label="Email"
                    type="email"
                    value={userProfile?.email}
                  />

                  <ProfileField
                    label="Phone"
                    type="tel"
                    value={userProfile?.phone}
                  />
                </div>

                <ProfileField
                  label="Address"
                  value={userProfile?.address}
                />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <ProfileField label="City" value={userProfile?.city} />
                  <ProfileField label="State" value={userProfile?.state} />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <ProfileField
                    label="Country"
                    value={userProfile?.country}
                  />

                  <ProfileField
                    label="Zip code"
                    value={userProfile?.zip}
                  />
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      <Modal
        isOpen={editProfile}
        onClose={() => setEditProfile(false)}
        title="Update Profile"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <input
            name="fullName"
            value={profileForm.fullName}
            onChange={handleChange}
            placeholder="Full name"
            required
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-violet-600"
          />

          <textarea
            name="bio"
            value={profileForm.bio}
            onChange={handleChange}
            placeholder="Write something about yourself"
            rows={4}
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-violet-600"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              name="gender"
              value={profileForm.gender}
              onChange={handleChange}
              placeholder="Gender"
              className="rounded-lg border border-gray-300 p-3 outline-none focus:border-violet-600"
            />

            <input
              name="dob"
              type="date"
              value={profileForm.dob}
              onChange={handleChange}
              className="rounded-lg border border-gray-300 p-3 outline-none focus:border-violet-600"
            />
          </div>

          <input
            name="phone"
            value={profileForm.phone}
            onChange={handleChange}
            placeholder="Phone number"
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-violet-600"
          />

          <input
            name="address"
            value={profileForm.address}
            onChange={handleChange}
            placeholder="Address"
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-violet-600"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              name="city"
              value={profileForm.city}
              onChange={handleChange}
              placeholder="City"
              className="rounded-lg border border-gray-300 p-3 outline-none focus:border-violet-600"
            />

            <input
              name="state"
              value={profileForm.state}
              onChange={handleChange}
              placeholder="State"
              className="rounded-lg border border-gray-300 p-3 outline-none focus:border-violet-600"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              name="country"
              value={profileForm.country}
              onChange={handleChange}
              placeholder="Country"
              className="rounded-lg border border-gray-300 p-3 outline-none focus:border-violet-600"
            />

            <input
              name="zip"
              value={profileForm.zip}
              onChange={handleChange}
              placeholder="Zip code"
              className="rounded-lg border border-gray-300 p-3 outline-none focus:border-violet-600"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-violet-600 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-wait disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </Modal>

      <Modal
        isOpen={clearAllTransactions}
        onClose={() => setClearAllTransactions(false)}
        title="Clear All Transactions Data"
      >
        <ConfirmAlert
          content="Are you sure you want to delete all transaction data?"
          onConfirm={handleClearAllTransactions}
          confirmContent="Delete"
          color="error"
        />
      </Modal>

      <Modal
        isOpen={deleteAccount}
        onClose={() => setDeleteAccount(false)}
        title="Delete Account"
      >
        <ConfirmAlert
          content="Are you sure you want to delete your account?"
          onConfirm={handleDeleteAccount}
          confirmContent="Delete"
          color="error"
        />
      </Modal>
    </DashboardLayout>
  );
};

export default Profile;