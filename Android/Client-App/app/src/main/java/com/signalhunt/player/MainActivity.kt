package com.signalhunt.player

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.ClearCredentialException
import androidx.credentials.exceptions.GetCredentialException
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.compose.viewModel
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.android.libraries.identity.googleid.GoogleIdTokenParsingException
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.UserProfileChangeRequest
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.SetOptions
import com.signalhunt.player.ui.theme.SignalHuntTheme
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await

private val ProfileAccentOptions = listOf(
    "#7CC7FF",
    "#9BE0C8",
    "#FF9B8E",
    "#F1C76E",
    "#C29BFF",
    "#7EE787",
)

data class PlayerProfile(
    val username: String = "",
    val displayName: String = "",
    val bio: String = "",
    val accentColor: String = ProfileAccentOptions.first(),
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val auth = FirebaseAuth.getInstance()
        val firestore = FirebaseFirestore.getInstance()
        val credentialManager = CredentialManager.create(this)

        setContent {
            SignalHuntTheme {
                Surface(modifier = Modifier.fillMaxSize()) {
                    val vm: AuthViewModel = viewModel(
                        factory = AuthViewModel.factory(auth, firestore),
                    )
                    AuthScreen(
                        vm = vm,
                        onGoogleSignIn = {
                            launchGoogleSignIn(
                                credentialManager = credentialManager,
                                onToken = vm::completeGoogleSignInToken,
                                onError = vm::setExternalStatus,
                            )
                        },
                        onSignOut = {
                            vm.signOut()
                            clearCredentialState(
                                credentialManager = credentialManager,
                                onError = vm::setExternalStatus,
                            )
                        },
                    )
                }
            }
        }
    }

    private fun launchGoogleSignIn(
        credentialManager: CredentialManager,
        onToken: (String) -> Unit,
        onError: (String) -> Unit,
    ) {
        val request = GetCredentialRequest.Builder()
            .addCredentialOption(
                GetGoogleIdOption.Builder()
                    .setServerClientId(getString(R.string.default_web_client_id))
                    .setFilterByAuthorizedAccounts(false)
                    .setAutoSelectEnabled(false)
                    .build(),
            )
            .build()

        lifecycleScope.launch {
            try {
                val result = credentialManager.getCredential(
                    context = this@MainActivity,
                    request = request,
                )
                val credential = result.credential
                if (
                    credential is CustomCredential &&
                    credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
                ) {
                    val tokenCredential = GoogleIdTokenCredential.createFrom(credential.data)
                    onToken(tokenCredential.idToken)
                } else {
                    onError("Google sign-in credential was not returned.")
                }
            } catch (error: GetCredentialException) {
                onError(error.localizedMessage ?: "Google sign-in failed.")
            } catch (error: GoogleIdTokenParsingException) {
                onError(error.localizedMessage ?: "Google token could not be parsed.")
            }
        }
    }

    private fun clearCredentialState(
        credentialManager: CredentialManager,
        onError: (String) -> Unit,
    ) {
        lifecycleScope.launch {
            try {
                credentialManager.clearCredentialState(ClearCredentialStateRequest())
            } catch (error: ClearCredentialException) {
                onError(error.localizedMessage ?: "Could not clear Google sign-in state.")
            }
        }
    }
}

data class AuthUiState(
    val status: String = "",
    val isLoading: Boolean = false,
    val isSignedIn: Boolean = false,
    val signedInLabel: String = "",
    val userUid: String = "",
    val userEmail: String = "",
    val providers: List<String> = emptyList(),
    val profileSyncStatus: String = "No profile synced yet.",
    val profile: PlayerProfile = PlayerProfile(),
    val profileLoaded: Boolean = false,
    val needsProfileSetup: Boolean = false,
)

class AuthViewModel(
    private val auth: FirebaseAuth,
    private val firestore: FirebaseFirestore,
) : ViewModel() {
    private val _uiState = MutableStateFlow(currentUiState())
    val uiState: StateFlow<AuthUiState> = _uiState.asStateFlow()

    init {
        viewModelScope.launch {
            callbackFlow {
                val listener = FirebaseAuth.AuthStateListener { firebaseAuth ->
                    trySend(firebaseAuth.currentUser)
                }
                auth.addAuthStateListener(listener)
                trySend(auth.currentUser)
                awaitClose { auth.removeAuthStateListener(listener) }
            }.collectLatest { user ->
                _uiState.value = currentUiState(
                    profileSyncStatus = _uiState.value.profileSyncStatus,
                    profile = if (user?.uid == _uiState.value.userUid) _uiState.value.profile else PlayerProfile(),
                    profileLoaded = false,
                    needsProfileSetup = false,
                )
                if (user != null) {
                    refreshProfile()
                }
            }
        }
    }

    private fun currentUiState(
        profileSyncStatus: String = "No profile synced yet.",
        profile: PlayerProfile = PlayerProfile(),
        profileLoaded: Boolean = false,
        needsProfileSetup: Boolean = false,
    ): AuthUiState {
        val user = auth.currentUser
        val fallbackLabel = profile.displayName.ifBlank {
            user?.displayName ?: user?.email?.substringBefore('@') ?: user?.uid ?: ""
        }
        return AuthUiState(
            status = currentStatus(fallbackLabel),
            isSignedIn = user != null,
            signedInLabel = fallbackLabel,
            userUid = user?.uid ?: "",
            userEmail = user?.email ?: "",
            providers = user?.providerData?.mapNotNull { it.providerId }?.filter { it.isNotBlank() } ?: emptyList(),
            profileSyncStatus = profileSyncStatus,
            profile = profile,
            profileLoaded = profileLoaded,
            needsProfileSetup = needsProfileSetup,
        )
    }

    private fun currentStatus(label: String = auth.currentUser?.displayName ?: auth.currentUser?.email ?: auth.currentUser?.uid ?: ""): String {
        if (label.isBlank()) return ""
        return "Signed in as $label"
    }

    private fun setLoading(loading: Boolean) {
        _uiState.update { it.copy(isLoading = loading) }
    }

    private fun setStatus(message: String) {
        _uiState.update {
            currentUiState(
                profileSyncStatus = it.profileSyncStatus,
                profile = it.profile,
                profileLoaded = it.profileLoaded,
                needsProfileSetup = it.needsProfileSetup,
            ).copy(
                status = message,
                isLoading = false,
            )
        }
    }

    fun setExternalStatus(message: String) {
        setStatus(message)
    }

    private fun defaultProfileForCurrentUser(): PlayerProfile {
        val user = auth.currentUser
        return PlayerProfile(
            username = "",
            displayName = user?.displayName ?: user?.email?.substringBefore('@') ?: "Player",
            bio = "",
            accentColor = ProfileAccentOptions.first(),
        )
    }

    private suspend fun ensureUserProfile() {
        val user = auth.currentUser ?: return
        val doc = firestore.collection("users").document(user.uid)
        val existing = doc.get().await()
        val fallbackProfile = defaultProfileForCurrentUser()
        val existingUsername = existing.getString("username").orEmpty()
        val existingDisplayName = existing.getString("displayName").orEmpty()
        val existingBio = existing.getString("bio").orEmpty()
        val existingAccentColor = existing.getString("accentColor").orEmpty()
        val payload = mutableMapOf<String, Any>(
            "uid" to user.uid,
            "displayName" to existingDisplayName.ifBlank { fallbackProfile.displayName },
            "email" to (user.email ?: ""),
            "photoURL" to (user.photoUrl?.toString() ?: ""),
            "providers" to user.providerData.mapNotNull { it.providerId }.filter { it.isNotBlank() },
            "updatedAt" to FieldValue.serverTimestamp(),
            "lastSeenAt" to FieldValue.serverTimestamp(),
            "username" to existingUsername,
            "bio" to existingBio,
            "accentColor" to existingAccentColor.ifBlank { fallbackProfile.accentColor },
        )
        if (!existing.exists()) {
            payload["role"] = "player"
            payload["createdAt"] = FieldValue.serverTimestamp()
        }
        doc.set(payload, SetOptions.merge()).await()
        _uiState.update {
            it.copy(profileSyncStatus = "Firestore users/${user.uid} synced.")
        }
    }

    private suspend fun refreshProfile() {
        val user = auth.currentUser ?: return
        val doc = firestore.collection("users").document(user.uid).get().await()
        val fallback = defaultProfileForCurrentUser()
        val profile = PlayerProfile(
            username = doc.getString("username").orEmpty(),
            displayName = doc.getString("displayName").orEmpty().ifBlank { fallback.displayName },
            bio = doc.getString("bio").orEmpty(),
            accentColor = doc.getString("accentColor").orEmpty().takeIf { it in ProfileAccentOptions }
                ?: fallback.accentColor,
        )
        val needsSetup = profile.username.isBlank()
        _uiState.update {
            currentUiState(
                profileSyncStatus = if (needsSetup) {
                    "Set your username to finish your player profile."
                } else {
                    "Profile ready."
                },
                profile = profile,
                profileLoaded = true,
                needsProfileSetup = needsSetup,
            )
        }
    }

    fun saveProfile(
        username: String,
        displayName: String,
        bio: String,
        accentColor: String,
    ) {
        val cleanUsername = username.trim().lowercase()
        val cleanDisplayName = displayName.trim()
        val cleanBio = bio.trim()

        when {
            cleanUsername.length < 3 -> {
                setStatus("Username must be at least 3 characters.")
                return
            }
            cleanUsername.length > 20 -> {
                setStatus("Username must stay under 20 characters.")
                return
            }
            !cleanUsername.matches(Regex("^[a-z0-9_]+$")) -> {
                setStatus("Username can use lowercase letters, numbers, and underscores only.")
                return
            }
            cleanDisplayName.isBlank() -> {
                setStatus("Display name cannot be empty.")
                return
            }
            cleanBio.length > 120 -> {
                setStatus("Bio must stay under 120 characters.")
                return
            }
            accentColor !in ProfileAccentOptions -> {
                setStatus("Choose one of the profile accent colors.")
                return
            }
        }

        viewModelScope.launch {
            setLoading(true)
            runCatching {
                val user = auth.currentUser ?: error("No signed in user.")
                val payload = mapOf(
                    "username" to cleanUsername,
                    "displayName" to cleanDisplayName,
                    "bio" to cleanBio,
                    "accentColor" to accentColor,
                    "updatedAt" to FieldValue.serverTimestamp(),
                    "lastSeenAt" to FieldValue.serverTimestamp(),
                )
                firestore.collection("users").document(user.uid).set(payload, SetOptions.merge()).await()
                user.updateProfile(
                    UserProfileChangeRequest.Builder()
                        .setDisplayName(cleanDisplayName)
                        .build(),
                ).await()
                refreshProfile()
            }.onSuccess {
                setStatus("Profile saved successfully.")
            }.onFailure {
                setStatus(it.message ?: "Profile save failed.")
            }
        }
    }

    fun signIn(email: String, password: String) {
        viewModelScope.launch {
            setLoading(true)
            runCatching {
                auth.signInWithEmailAndPassword(email.trim(), password).await()
                ensureUserProfile()
                refreshProfile()
            }.onSuccess {
                setStatus(currentStatus(_uiState.value.profile.displayName.ifBlank { _uiState.value.signedInLabel }))
            }.onFailure {
                _uiState.update { it.copy(profileSyncStatus = "Profile sync not completed.") }
                setStatus(it.message ?: "Email sign-in failed.")
            }
        }
    }

    fun register(email: String, password: String) {
        viewModelScope.launch {
            setLoading(true)
            runCatching {
                auth.createUserWithEmailAndPassword(email.trim(), password).await()
                ensureUserProfile()
                refreshProfile()
            }.onSuccess {
                setStatus("Account created. Finish your profile.")
            }.onFailure {
                _uiState.update { it.copy(profileSyncStatus = "Profile sync not completed.") }
                setStatus(it.message ?: "Account creation failed.")
            }
        }
    }

    fun completeGoogleSignInToken(idToken: String) {
        viewModelScope.launch {
            setLoading(true)
            runCatching {
                val credential = GoogleAuthProvider.getCredential(idToken, null)
                auth.signInWithCredential(credential).await()
                ensureUserProfile()
                refreshProfile()
            }.onSuccess {
                setStatus("Google login successful. Customize your profile next.")
            }.onFailure {
                _uiState.update { it.copy(profileSyncStatus = "Profile sync not completed.") }
                setStatus(it.message ?: "Google sign-in failed.")
            }
        }
    }

    fun signOut() {
        auth.signOut()
        _uiState.value = currentUiState(profileSyncStatus = "Signed out.")
        setStatus("Signed out")
    }

    companion object {
        fun factory(
            auth: FirebaseAuth,
            firestore: FirebaseFirestore,
        ): ViewModelProvider.Factory = object : ViewModelProvider.Factory {
            @Suppress("UNCHECKED_CAST")
            override fun <T : ViewModel> create(modelClass: Class<T>): T {
                return AuthViewModel(auth, firestore) as T
            }
        }
    }
}

@Composable
private fun AuthScreen(
    vm: AuthViewModel,
    onGoogleSignIn: () -> Unit,
    onSignOut: () -> Unit,
) {
    val state by vm.uiState.collectAsState()
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var showSuccessSplash by remember(state.userUid) { mutableStateOf(true) }

    LaunchedEffect(state.isSignedIn, state.userUid) {
        if (state.isSignedIn) {
            showSuccessSplash = true
            delay(1600)
            showSuccessSplash = false
        } else {
            showSuccessSplash = true
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF0D1117)),
    ) {
        when {
            state.isSignedIn && showSuccessSplash -> {
                AuthSuccessScreen(
                    playerName = state.signedInLabel,
                    status = state.status,
                    isLoading = state.isLoading,
                    onSignOut = onSignOut,
                )
            }

            state.isSignedIn -> {
                ProfileHubScreen(
                    state = state,
                    onSaveProfile = vm::saveProfile,
                    onSignOut = onSignOut,
                )
            }

            else -> {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .statusBarsPadding()
                        .verticalScroll(rememberScrollState())
                        .padding(horizontal = 24.dp, vertical = 24.dp),
                    verticalArrangement = Arrangement.Center,
                ) {
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .graphicsLayer { alpha = 1f },
                        shape = RoundedCornerShape(8.dp),
                        color = Color(0xFF11161C),
                        tonalElevation = 0.dp,
                        shadowElevation = 0.dp,
                        border = BorderStroke(1.dp, Color(0x18FFFFFF)),
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 20.dp, vertical = 20.dp),
                        ) {
                            Text(
                                text = "Signal Hunt",
                                style = MaterialTheme.typography.headlineSmall,
                                color = MaterialTheme.colorScheme.onSurface,
                            )

                            if (state.isLoading || state.status.isNotBlank()) {
                                Spacer(Modifier.height(16.dp))
                                StatusMessage(
                                    status = state.status,
                                    isLoading = state.isLoading,
                                )
                            }

                            Spacer(Modifier.height(16.dp))

                            AuthField(
                                value = email,
                                onValueChange = { email = it },
                                label = "Email",
                                placeholder = "player@signalhunt.app",
                                enabled = !state.isLoading,
                                keyboardType = KeyboardType.Email,
                            )
                            Spacer(Modifier.height(10.dp))
                            AuthField(
                                value = password,
                                onValueChange = { password = it },
                                label = "Password",
                                placeholder = "",
                                enabled = !state.isLoading,
                                keyboardType = KeyboardType.Password,
                                isPassword = true,
                            )

                            Spacer(Modifier.height(12.dp))

                            Button(
                                onClick = { vm.signIn(email, password) },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(52.dp),
                                enabled = !state.isLoading,
                                shape = RoundedCornerShape(6.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color(0xFFE6EDF3),
                                    contentColor = MaterialTheme.colorScheme.onPrimary,
                                ),
                            ) {
                                AnimatedContent(targetState = state.isLoading, label = "sign_in_loading") { loading ->
                                    if (loading) {
                                        Row(
                                            horizontalArrangement = Arrangement.Center,
                                            verticalAlignment = Alignment.CenterVertically,
                                        ) {
                                            CircularProgressIndicator(
                                                modifier = Modifier.size(18.dp),
                                                strokeWidth = 2.dp,
                                                color = MaterialTheme.colorScheme.onPrimary,
                                            )
                                            Spacer(Modifier.width(10.dp))
                                            Text("Please wait")
                                        }
                                    } else {
                                        Text("Sign in")
                                    }
                                }
                            }

                            Spacer(Modifier.height(8.dp))

                            OutlinedButton(
                                onClick = { vm.register(email, password) },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(52.dp),
                                enabled = !state.isLoading,
                                shape = RoundedCornerShape(6.dp),
                                border = BorderStroke(1.dp, Color(0x44FFFFFF)),
                                colors = ButtonDefaults.outlinedButtonColors(
                                    containerColor = Color.Transparent,
                                    contentColor = MaterialTheme.colorScheme.onSurface,
                                ),
                            ) {
                                Text("Create account")
                            }

                            Spacer(Modifier.height(12.dp))

                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(1.dp)
                                        .background(Color(0x22FFFFFF)),
                                )
                                Text(
                                    text = "  or  ",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(1.dp)
                                        .background(Color(0x22FFFFFF)),
                                )
                            }

                            Spacer(Modifier.height(16.dp))

                            OutlinedButton(
                                onClick = onGoogleSignIn,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(52.dp),
                                enabled = !state.isLoading,
                                shape = RoundedCornerShape(6.dp),
                                border = BorderStroke(1.dp, Color(0xFF355072)),
                                colors = ButtonDefaults.outlinedButtonColors(
                                    containerColor = Color.Transparent,
                                    contentColor = MaterialTheme.colorScheme.onSurface,
                                ),
                            ) {
                                Row(
                                    horizontalArrangement = Arrangement.Center,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    GoogleMark(modifier = Modifier.size(18.dp))
                                    Spacer(Modifier.width(10.dp))
                                    Text("Google")
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AuthSuccessScreen(
    playerName: String,
    status: String,
    isLoading: Boolean,
    onSignOut: () -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .padding(horizontal = 24.dp, vertical = 24.dp),
        verticalArrangement = Arrangement.Center,
    ) {
        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(8.dp),
            color = Color(0xFF11161C),
            border = BorderStroke(1.dp, Color(0x18FFFFFF)),
            shadowElevation = 0.dp,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(20.dp),
            ) {
                Text(
                    text = playerName,
                    style = MaterialTheme.typography.headlineSmall,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                Spacer(Modifier.height(14.dp))
                StatusMessage(
                    status = if (isLoading) "Syncing account..." else status,
                    isLoading = isLoading,
                )
                Spacer(Modifier.height(14.dp))
                OutlinedButton(
                    onClick = onSignOut,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp),
                    shape = RoundedCornerShape(6.dp),
                    border = BorderStroke(1.dp, Color(0x30FFFFFF)),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = Color.Transparent,
                        contentColor = MaterialTheme.colorScheme.onSurface,
                    ),
                ) {
                    Text("Sign out")
                }
            }
        }
    }
}

@Composable
private fun ProfileHubScreen(
    state: AuthUiState,
    onSaveProfile: (String, String, String, String) -> Unit,
    onSignOut: () -> Unit,
) {
    var username by remember(state.userUid, state.profileLoaded) { mutableStateOf(state.profile.username) }
    var displayName by remember(state.userUid, state.profileLoaded) { mutableStateOf(state.profile.displayName) }
    var bio by remember(state.userUid, state.profileLoaded) { mutableStateOf(state.profile.bio) }
    var accentColor by remember(state.userUid, state.profileLoaded) { mutableStateOf(state.profile.accentColor) }

    LaunchedEffect(state.profile) {
        username = state.profile.username
        displayName = state.profile.displayName
        bio = state.profile.bio
        accentColor = state.profile.accentColor
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 24.dp, vertical = 24.dp),
    ) {
        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(8.dp),
            color = Color(0xFF11161C),
            border = BorderStroke(1.dp, Color(0x18FFFFFF)),
            shadowElevation = 0.dp,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(20.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (state.needsProfileSetup) "Finish your profile" else "Player profile",
                            style = MaterialTheme.typography.headlineSmall,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = "Customize how you appear after login.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    ProfileBadge(
                        displayName = displayName.ifBlank { state.signedInLabel.ifBlank { "P" } },
                        accentColor = accentColor,
                    )
                }

                Spacer(Modifier.height(14.dp))
                StatusMessage(
                    status = state.profileSyncStatus.ifBlank { state.status },
                    isLoading = state.isLoading,
                )

                if (state.needsProfileSetup) {
                    Spacer(Modifier.height(12.dp))
                    Surface(
                        shape = RoundedCornerShape(6.dp),
                        color = Color(0x1A7CC7FF),
                        border = BorderStroke(1.dp, Color(0x337CC7FF)),
                    ) {
                        Text(
                            text = "Pick a username first. This becomes your player identity in rooms and lobbies.",
                            modifier = Modifier.padding(12.dp),
                            color = MaterialTheme.colorScheme.onSurface,
                            style = MaterialTheme.typography.bodyMedium,
                        )
                    }
                }

                Spacer(Modifier.height(16.dp))
                AuthField(
                    value = username,
                    onValueChange = { username = it.lowercase().replace(" ", "") },
                    label = "Username",
                    placeholder = "signal_runner",
                    enabled = !state.isLoading,
                    keyboardType = KeyboardType.Text,
                    capitalization = KeyboardCapitalization.None,
                )
                Spacer(Modifier.height(10.dp))
                AuthField(
                    value = displayName,
                    onValueChange = { displayName = it },
                    label = "Display name",
                    placeholder = "Signal Runner",
                    enabled = !state.isLoading,
                    keyboardType = KeyboardType.Text,
                    capitalization = KeyboardCapitalization.Words,
                )
                Spacer(Modifier.height(10.dp))
                AuthField(
                    value = bio,
                    onValueChange = { if (it.length <= 120) bio = it },
                    label = "Bio",
                    placeholder = "Short tactical intro",
                    enabled = !state.isLoading,
                    keyboardType = KeyboardType.Text,
                    capitalization = KeyboardCapitalization.Sentences,
                    singleLine = false,
                    minLines = 3,
                )

                Spacer(Modifier.height(16.dp))
                Text(
                    text = "Profile accent",
                    style = MaterialTheme.typography.titleLarge,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    ProfileAccentOptions.take(3).forEach { option ->
                        AccentChoice(
                            colorHex = option,
                            selected = accentColor == option,
                            onClick = { accentColor = option },
                        )
                    }
                }
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    ProfileAccentOptions.drop(3).forEach { option ->
                        AccentChoice(
                            colorHex = option,
                            selected = accentColor == option,
                            onClick = { accentColor = option },
                        )
                    }
                }

                Spacer(Modifier.height(18.dp))
                ProfilePreviewCard(
                    username = username,
                    displayName = displayName,
                    bio = bio,
                    accentColor = accentColor,
                    email = state.userEmail,
                )

                Spacer(Modifier.height(18.dp))
                Button(
                    onClick = { onSaveProfile(username, displayName, bio, accentColor) },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp),
                    enabled = !state.isLoading,
                    shape = RoundedCornerShape(6.dp),
                ) {
                    Text(if (state.needsProfileSetup) "Save profile and continue" else "Save profile")
                }

                Spacer(Modifier.height(14.dp))
                CompactInfoRow("Email", state.userEmail.ifBlank { "No email" })
                CompactInfoRow("UID", state.userUid)
                CompactInfoRow("Providers", state.providers.joinToString().ifBlank { "None" })

                Spacer(Modifier.height(14.dp))
                OutlinedButton(
                    onClick = onSignOut,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp),
                    shape = RoundedCornerShape(6.dp),
                    border = BorderStroke(1.dp, Color(0x30FFFFFF)),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = Color.Transparent,
                        contentColor = MaterialTheme.colorScheme.onSurface,
                    ),
                ) {
                    Text("Sign out")
                }
            }
        }
    }
}

@Composable
private fun ProfileBadge(
    displayName: String,
    accentColor: String,
) {
    val accent = accentColor.parseColorOrDefault()
    Box(
        modifier = Modifier
            .size(56.dp)
            .clip(CircleShape)
            .background(accent.copy(alpha = 0.2f))
            .border(1.dp, accent, CircleShape),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = displayName.trim().take(1).ifBlank { "P" }.uppercase(),
            color = accent,
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold,
        )
    }
}

@Composable
private fun AccentChoice(
    colorHex: String,
    selected: Boolean,
    onClick: () -> Unit,
) {
    val accent = colorHex.parseColorOrDefault()
    Box(
        modifier = Modifier
            .size(44.dp)
            .clip(CircleShape)
            .background(accent)
            .border(
                width = if (selected) 3.dp else 1.dp,
                color = if (selected) Color.White else Color(0x33FFFFFF),
                shape = CircleShape,
            )
            .clickable(onClick = onClick),
    )
}

@Composable
private fun ProfilePreviewCard(
    username: String,
    displayName: String,
    bio: String,
    accentColor: String,
    email: String,
) {
    val accent = accentColor.parseColorOrDefault()
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(8.dp),
        color = Color(0xFF0F141A),
        border = BorderStroke(1.dp, accent.copy(alpha = 0.5f)),
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                text = displayName.ifBlank { "Unnamed Player" },
                style = MaterialTheme.typography.titleLarge,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Spacer(Modifier.height(6.dp))
            Text(
                text = "@${username.ifBlank { "username" }}",
                style = MaterialTheme.typography.bodyMedium,
                color = accent,
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = bio.ifBlank { "Your tactical profile preview appears here." },
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Spacer(Modifier.height(10.dp))
            Text(
                text = email.ifBlank { "No email linked" },
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurface,
            )
        }
    }
}

@Composable
private fun CompactInfoRow(label: String, value: String) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(bottom = 10.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Text(
            text = value,
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurface,
        )
    }
}

@Composable
private fun StatusMessage(
    status: String,
    isLoading: Boolean,
) {
    val accent = when {
        status.contains("successful", ignoreCase = true) -> Color(0xFF6BE7C8)
        status.contains("synced", ignoreCase = true) -> Color(0xFF6BE7C8)
        status.contains("ready", ignoreCase = true) -> Color(0xFF6BE7C8)
        status.contains("failed", ignoreCase = true) -> Color(0xFFFF8B7B)
        status.contains("must", ignoreCase = true) -> Color(0xFFFFC46B)
        status.contains("signed out", ignoreCase = true) -> Color(0xFFFFC46B)
        else -> MaterialTheme.colorScheme.secondary
    }

    Surface(
        shape = RoundedCornerShape(6.dp),
        color = Color(0xCC121820),
        border = BorderStroke(1.dp, Color(0x22FFFFFF)),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .size(10.dp)
                    .background(accent),
            )
            Spacer(Modifier.width(10.dp))
            Text(
                text = if (isLoading) "Contacting Firebase..." else status,
                color = MaterialTheme.colorScheme.onSurface,
                style = MaterialTheme.typography.bodyMedium,
            )
        }
    }
}

@Composable
private fun AuthField(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    placeholder: String,
    enabled: Boolean,
    keyboardType: KeyboardType,
    isPassword: Boolean = false,
    capitalization: KeyboardCapitalization = KeyboardCapitalization.None,
    singleLine: Boolean = true,
    minLines: Int = 1,
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        modifier = Modifier.fillMaxWidth(),
        label = { Text(label) },
        placeholder = {
            if (placeholder.isNotBlank()) {
                Text(placeholder)
            }
        },
        singleLine = singleLine,
        minLines = minLines,
        enabled = enabled,
        shape = RoundedCornerShape(6.dp),
        keyboardOptions = KeyboardOptions(
            keyboardType = keyboardType,
            capitalization = capitalization,
        ),
        visualTransformation = if (isPassword) PasswordVisualTransformation() else VisualTransformation.None,
        colors = OutlinedTextFieldDefaults.colors(
            focusedContainerColor = Color(0xFF10161E),
            unfocusedContainerColor = Color(0xFF10161E),
            disabledContainerColor = Color(0x9910161E),
            focusedBorderColor = MaterialTheme.colorScheme.primary,
            unfocusedBorderColor = Color(0x334B5A69),
            focusedLabelColor = MaterialTheme.colorScheme.primary,
            unfocusedLabelColor = MaterialTheme.colorScheme.onSurfaceVariant,
            focusedTextColor = MaterialTheme.colorScheme.onSurface,
            unfocusedTextColor = MaterialTheme.colorScheme.onSurface,
            cursorColor = MaterialTheme.colorScheme.primary,
            focusedPlaceholderColor = MaterialTheme.colorScheme.onSurfaceVariant,
            unfocusedPlaceholderColor = MaterialTheme.colorScheme.onSurfaceVariant,
        ),
    )
}

@Composable
private fun GoogleMark(modifier: Modifier = Modifier) {
    Image(
        painter = painterResource(id = R.drawable.ic_google_logo),
        contentDescription = null,
        modifier = modifier,
    )
}

private fun String.parseColorOrDefault(): Color = try {
    Color(android.graphics.Color.parseColor(this))
} catch (_: IllegalArgumentException) {
    Color(0xFF7CC7FF)
}
